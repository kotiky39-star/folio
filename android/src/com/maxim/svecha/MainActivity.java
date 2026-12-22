package com.maxim.svecha;

import android.app.Activity;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.ClipData;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.Charset;
import java.nio.charset.CodingErrorAction;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Calendar;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * «Свеча» — офлайн-читалка классики.
 * Интерфейс живёт в assets/www, тексты книг — в assets/www/books.
 * JS-мост доступен только страницам file:///android_asset/www/;
 * внешние ссылки уходят в системный браузер.
 */
public class MainActivity extends Activity {
    private static final String ASSET_PREFIX = "file:///android_asset/www/";
    private static final String ASSET_INDEX = ASSET_PREFIX + "index.html";
    private static final String PROVIDER = "content://com.maxim.svecha.apkprovider/";

    /**
     * Манифест обновлений: JSON вида
     * {"versionCode":4,"versionName":"1.3","apkUrl":"https://…/svecha.apk","notes":"Что нового"}
     */
    private static final String UPDATE_MANIFEST_URL =
            "https://drive.usercontent.google.com/download?id=1U8GqNV7EiUuLJUqhfvGeXuiAMKrC82T2&export=download&confirm=t";

    private static final Set<String> BOOK_IDS = new HashSet<>(Arrays.asList(
            "dama", "pikovaya", "mumu", "nos", "belie", "kashtanka", "kavkaz",
            "alice", "pride", "frankenstein", "dracula", "sherlock", "dorian",
            "treasure", "gatsby"));

    private static final String[] FETCH_HOSTS = {
            "archive.org", "openlibrary.org", "covers.openlibrary.org",
            "export.arxiv.org", "arxiv.org", "ru.wikisource.org",
            "en.wikisource.org", "www.gutenberg.org", "gutenberg.org",
            "standardebooks.org", "doaj.org"
    };

    /** Обновления скачиваем только с Google Drive. */
    private static final String[] UPDATE_HOSTS = {
            "drive.google.com", "googleusercontent.com", "usercontent.google.com"
    };

    private static final int MAX_FETCH_BYTES = 12 * 1024 * 1024;
    private static final int MAX_MANIFEST_BYTES = 1024 * 1024;
    private static final long MAX_APK_BYTES = 200L * 1024 * 1024;

    private WebView webView;
    private final Bridge bridge = new Bridge();
    private ValueCallback<Uri[]> fileCallback;
    private volatile boolean readerActive;
    private TextToSpeech tts;
    private boolean ttsReady;
    private String pendingSpeakText;
    private String pendingSpeakLang;

    private final AtomicBoolean updateChecking = new AtomicBoolean(false);
    private final AtomicBoolean updateDownloading = new AtomicBoolean(false);
    private final ConcurrentHashMap<String, String> bookCache =
            new ConcurrentHashMap<>();

    private String startBookId;
    private int startChapter;
    private String lastWidgetKey = "";
    private long lastWidgetRefreshAt;

    // ------------------------------------------------------------------ life

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        extractStartBook(getIntent());
        setupWebView();
        boolean restored = false;
        if (savedInstanceState != null) {
            restored = webView.restoreState(savedInstanceState) != null;
        }
        if (!restored) webView.loadUrl(ASSET_INDEX);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        extractStartBook(intent);
        if (startBookId != null && webView != null) {
            // Приложение уже работало: JS может забрать книгу через
            // getStartBook() сам или по этому событию.
            webView.evaluateJavascript(
                    "window.onStartBook && window.onStartBook()", null);
        }
    }

    private void extractStartBook(Intent intent) {
        if (intent == null) return;
        String bookId = intent.getStringExtra("bookId");
        if (bookId != null && bookId.length() > 0) {
            startBookId = bookId;
            startChapter = Math.max(0, intent.getIntExtra("chapter", 0));
        }
    }

    private void setupWebView() {
        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);          // только собственные assets
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSafeBrowsingEnabled(true);
        // Системный масштаб шрифта не трогаем (доступность).

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view,
                                                    WebResourceRequest request) {
                return handleNavigation(request.getUrl().toString());
            }

            @Override
            @SuppressWarnings("deprecation")
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleNavigation(url);
            }

            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                super.onPageStarted(view, url, favicon);
                if (url != null && !url.startsWith(ASSET_PREFIX)) {
                    view.removeJavascriptInterface("Android");
                }
            }

            @Override
            public boolean onRenderProcessGone(WebView view,
                                               RenderProcessGoneDetail detail) {
                // Рендерер WebView упал: пересоздаём WebView вместо краша всего приложения.
                try {
                    ViewGroup parent = (ViewGroup) view.getParent();
                    if (parent != null) parent.removeView(view);
                    view.destroy();
                } catch (Exception ignored) {}
                setupWebView();
                webView.loadUrl(ASSET_INDEX);
                return true;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view,
                    ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                String[] accept = params.getAcceptTypes();
                List<String> types = new ArrayList<>();
                if (accept != null) {
                    for (String t : accept) {
                        if (t != null && t.trim().length() > 0) types.add(t.trim());
                    }
                }
                if (types.size() == 1) {
                    intent.setType(types.get(0));
                } else {
                    intent.setType("*/*");
                    if (types.size() > 1) {
                        intent.putExtra(Intent.EXTRA_MIME_TYPES,
                                types.toArray(new String[types.size()]));
                    }
                }
                if (params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) {
                    intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                }
                try {
                    startActivityForResult(intent, 42);
                    return true;
                } catch (Exception e) {
                    fileCallback = null;
                    return false;
                }
            }
        });

        webView.addJavascriptInterface(bridge, "Android");
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.addJavascriptInterface(bridge, "Android");
        setContentView(webView);
    }

    /** Свои страницы — в WebView, внешние http(s) — в браузер, остальное блокируем. */
    private boolean handleNavigation(String url) {
        if (url == null) return true;
        if (url.startsWith(ASSET_PREFIX)) return false;
        if (url.startsWith("https://") || url.startsWith("http://")
                || url.startsWith("mailto:") || url.startsWith("tel:")) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            } catch (Exception e) {
                toast("Не удалось открыть ссылку");
            }
            return true;
        }
        return true;
    }

    @Override
    protected void onPause() {
        if (webView != null) {
            webView.onPause();
            webView.pauseTimers();
        }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.resumeTimers();
            webView.onResume();
        }
    }

    @Override
    protected void onDestroy() {
        if (tts != null) {
            try { tts.stop(); } catch (Exception ignored) {}
            try { tts.shutdown(); } catch (Exception ignored) {}
            tts = null;
            ttsReady = false;
        }
        if (webView != null) {
            try {
                webView.stopLoading();
                ViewGroup parent = (ViewGroup) webView.getParent();
                if (parent != null) parent.removeView(webView);
                webView.removeJavascriptInterface("Android");
                webView.destroy();
            } catch (Exception ignored) {}
            webView = null;
        }
        super.onDestroy();
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != 42 || fileCallback == null) return;
        Uri[] result = null;
        if (resultCode == RESULT_OK && data != null) {
            List<Uri> uris = new ArrayList<>();
            ClipData clip = data.getClipData();
            if (clip != null) {
                for (int i = 0; i < clip.getItemCount(); i++) {
                    Uri uri = clip.getItemAt(i).getUri();
                    if (uri != null) uris.add(uri);
                }
            }
            if (uris.isEmpty() && data.getData() != null) uris.add(data.getData());
            if (!uris.isEmpty()) result = uris.toArray(new Uri[uris.size()]);
        }
        fileCallback.onReceiveValue(result);
        fileCallback = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    private void handleBack() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            finish();
        }
    }

    @Override
    public void onBackPressed() {
        handleBack();
    }

    /** Predictive back (Android 13+): регистрируем колбэк рефлексией, чтобы не падать на старых. */
    private void registerPredictiveBack() {
        if (Build.VERSION.SDK_INT < 33) return;
        try {
            Class<?> callbackClass = Class.forName("android.window.OnBackInvokedCallback");
            Object callback = Proxy.newProxyInstance(
                    getClassLoader(), new Class<?>[]{callbackClass},
                    new InvocationHandler() {
                        @Override
                        public Object invoke(Object proxy, Method method, Object[] args) {
                            if ("onBackInvoked".equals(method.getName())) handleBack();
                            return null;
                        }
                    });
            Method getDispatcher = Activity.class.getMethod("getOnBackInvokedDispatcher");
            Object dispatcher = getDispatcher.invoke(this);
            Method register = dispatcher.getClass().getMethod(
                    "registerOnBackInvokedCallback", int.class, callbackClass);
            register.invoke(dispatcher, 0, callback); // PRIORITY_DEFAULT
        } catch (Exception ignored) {
            // Остаётся обычный onBackPressed.
        }
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (readerActive && (keyCode == KeyEvent.KEYCODE_VOLUME_DOWN
                || keyCode == KeyEvent.KEYCODE_VOLUME_UP)) {
            if (event.getRepeatCount() == 0 && webView != null) {
                String dir = keyCode == KeyEvent.KEYCODE_VOLUME_DOWN ? "down" : "up";
                webView.evaluateJavascript(
                        "window.onVolumeKey && window.onVolumeKey('" + dir + "')", null);
            }
            return true; // repeat-события тоже глотаем, но не листаем
        }
        return super.onKeyDown(keyCode, event);
    }

    private void toast(final String text) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                Toast.makeText(MainActivity.this, text, Toast.LENGTH_LONG).show();
            }
        });
    }

    // --------------------------------------------------------------- network

    private static boolean hostAllowed(String host, String[] allowed) {
        if (host == null) return false;
        String h = host.toLowerCase(Locale.US);
        for (String a : allowed) {
            if (h.equals(a) || h.endsWith("." + a)) return true;
        }
        return false;
    }

    private static void validateHttps(URL url, String[] allowedHosts) throws Exception {
        if (!"https".equals(url.getProtocol())) throw new Exception("not https");
        if (url.getUserInfo() != null) throw new Exception("userinfo not allowed");
        int port = url.getPort();
        if (port != -1 && port != 443) throw new Exception("port not allowed");
        if (!hostAllowed(url.getHost(), allowedHosts)) {
            throw new Exception("host not allowed: " + url.getHost());
        }
    }

    private static class HttpResult {
        byte[] body;
        String contentType;
    }

    /**
     * GET с ручными редиректами: каждый шаг проверяется по белому списку хостов.
     * Бросает Exception с понятной причиной при плохом статусе/размере.
     */
    private HttpResult httpGetBytes(String startUrl, String[] allowedHosts,
                                    int maxBytes, int readTimeoutMs) throws Exception {
        String current = startUrl;
        for (int hop = 0; hop <= 5; hop++) {
            URL url = new URL(current);
            validateHttps(url, allowedHosts);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(readTimeoutMs);
            conn.setRequestProperty("User-Agent", "SvechaReader");
            conn.setInstanceFollowRedirects(false);
            try {
                int code = conn.getResponseCode();
                if (code >= 300 && code < 400) {
                    String location = conn.getHeaderField("Location");
                    if (location == null || location.length() == 0) {
                        throw new Exception("HTTP " + code + " without Location");
                    }
                    current = new URL(url, location).toString();
                    continue;
                }
                if (code < 200 || code >= 300) throw new Exception("HTTP " + code);
                long declared = conn.getContentLengthLong();
                if (declared > maxBytes) throw new Exception("too large");
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                try (InputStream in = conn.getInputStream()) {
                    byte[] buf = new byte[16384];
                    int n;
                    while ((n = in.read(buf)) > 0) {
                        out.write(buf, 0, n);
                        if (out.size() > maxBytes) throw new Exception("too large");
                    }
                }
                HttpResult result = new HttpResult();
                result.body = out.toByteArray();
                result.contentType = conn.getContentType();
                return result;
            } finally {
                conn.disconnect();
            }
        }
        throw new Exception("too many redirects");
    }

    /** Декодирует текст: charset из Content-Type, строгий UTF-8, fallback windows-1251. */
    private static String decodeText(byte[] body, String contentType) {
        String charsetName = null;
        if (contentType != null) {
            for (String part : contentType.split(";")) {
                String p = part.trim();
                if (p.toLowerCase(Locale.US).startsWith("charset=")) {
                    charsetName = p.substring("charset=".length())
                            .replace("\"", "").trim();
                }
            }
        }
        List<Charset> candidates = new ArrayList<>();
        if (charsetName != null && charsetName.length() > 0) {
            try { candidates.add(Charset.forName(charsetName)); }
            catch (Exception ignored) {}
        }
        candidates.add(StandardCharsets.UTF_8);
        for (Charset cs : candidates) {
            try {
                return cs.newDecoder()
                        .onMalformedInput(CodingErrorAction.REPORT)
                        .onUnmappableCharacter(CodingErrorAction.REPORT)
                        .decode(ByteBuffer.wrap(body)).toString();
            } catch (CharacterCodingException e) {
                // пробуем следующую кодировку
            }
        }
        // Старые тексты Gutenberg/IA часто в windows-1251 / ISO-8859-1.
        return new String(body, Charset.forName("windows-1251"));
    }

    private void sendUpdateResult(JSONObject result) {
        final String js = "window.onUpdateResult && window.onUpdateResult("
                + JSONObject.quote(result.toString()) + ")";
        runOnUiThread(new Runnable() {
            @Override public void run() {
                if (webView != null) webView.evaluateJavascript(js, null);
            }
        });
    }

    private JSONObject result(String status) {
        JSONObject o = new JSONObject();
        try { o.put("status", status); } catch (Exception ignored) {}
        return o;
    }

    private JSONObject errorResult(String message) {
        JSONObject o = result("error");
        try { o.put("message", message == null ? "" : message); }
        catch (Exception ignored) {}
        return o;
    }

    private int currentVersionCode() {
        try {
            PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
            return (int) (Build.VERSION.SDK_INT >= 28
                    ? info.getLongVersionCode() : info.versionCode);
        } catch (Exception e) {
            return 0;
        }
    }

    // ------------------------------------------------------------- reminders

    public static void scheduleReminders(Context context) {
        SharedPreferences prefs = context.getSharedPreferences("widget", MODE_PRIVATE);
        AlarmManager alarms = (AlarmManager) context.getSystemService(ALARM_SERVICE);
        if (alarms == null) return;
        scheduleOne(context, alarms, "goal", 20, 0,
                prefs.getBoolean("goalEnabled", false));
        scheduleOne(context, alarms, "quote", 9, 0,
                prefs.getBoolean("quoteEnabled", false));
    }

    private static void scheduleOne(Context context, AlarmManager alarms,
                                    String kind, int hour, int minute, boolean enabled) {
        Intent intent = new Intent(context, ReminderReceiver.class);
        intent.putExtra("kind", kind);
        int code = "quote".equals(kind) ? 2 : 1;
        PendingIntent pending = PendingIntent.getBroadcast(context, code, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        if (!enabled) {
            alarms.cancel(pending);
            return;
        }
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, hour);
        cal.set(Calendar.MINUTE, minute);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis()) {
            cal.add(Calendar.DAY_OF_YEAR, 1);
        }
        try {
            boolean exact = Build.VERSION.SDK_INT < 31
                    || alarms.canScheduleExactAlarms();
            if (exact) {
                alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,
                        cal.getTimeInMillis(), pending);
            } else {
                alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,
                        cal.getTimeInMillis(), pending);
            }
        } catch (Exception ignored) {
            try {
                alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,
                        cal.getTimeInMillis(), pending);
            } catch (Exception ignored2) {}
        }
    }

    /** Компонент лаунчера, который сейчас включён (MainActivity или алиас иконки). */
    static ComponentName enabledLauncherComponent(Context context) {
        String pkg = context.getPackageName();
        String[] names = {".MainActivity", ".IconBook", ".IconMoon"};
        PackageManager pm = context.getPackageManager();
        for (String name : names) {
            ComponentName component = new ComponentName(pkg, pkg + name);
            int state = pm.getComponentEnabledSetting(component);
            if (state == PackageManager.COMPONENT_ENABLED_STATE_ENABLED) {
                return component;
            }
        }
        // Ни у кого нет явного ENABLED: по умолчанию включён MainActivity.
        return new ComponentName(pkg, pkg + ".MainActivity");
    }

    static Intent launchIntent(Context context) {
        Intent intent = new Intent(Intent.ACTION_MAIN);
        intent.setComponent(enabledLauncherComponent(context));
        intent.addCategory(Intent.CATEGORY_LAUNCHER);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return intent;
    }

    // ---------------------------------------------------------------- bridge

    /** Мост для JS: книги, библиотеки, обновления, шаринг, виджет, напоминания. */
    public class Bridge {

        @JavascriptInterface
        public String getBook(String id) {
            if (id == null || !BOOK_IDS.contains(id)) {
                return "{\"id\":\"\",\"chapters\":[],\"error\":\"unknown book\"}";
            }
            String cached = bookCache.get(id);
            if (cached != null) return cached;
            try (InputStream in = getAssets().open("www/books/" + id + ".json")) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                String text = new String(out.toByteArray(), StandardCharsets.UTF_8);
                bookCache.put(id, text);
                return text;
            } catch (Exception e) {
                return "{\"id\":\"" + id + "\",\"chapters\":[],\"error\":\""
                        + String.valueOf(e.getMessage()).replace("\"", "'") + "\"}";
            }
        }

        /** Книга с виджета/уведомления: "bookId|chapter", отдаётся один раз. */
        @JavascriptInterface
        public synchronized String getStartBook() {
            if (startBookId == null) return "";
            String value = startBookId + "|" + startChapter;
            startBookId = null;
            startChapter = 0;
            return value;
        }

        /** Скачивает текст по HTTPS для экрана библиотек (обход CORS WebView). */
        @JavascriptInterface
        public void fetchText(final String url, final String callbackId) {
            new Thread(new Runnable() {
                @Override public void run() {
                    String payload;
                    try {
                        HttpResult res = httpGetBytes(url, FETCH_HOSTS,
                                MAX_FETCH_BYTES, 60000);
                        JSONObject o = new JSONObject();
                        o.put("ok", true);
                        o.put("text", decodeText(res.body, res.contentType));
                        payload = o.toString();
                    } catch (Exception e) {
                        JSONObject o = new JSONObject();
                        try {
                            o.put("ok", false);
                            o.put("error", String.valueOf(e.getMessage()));
                        } catch (Exception ignored) {}
                        payload = o.toString();
                    }
                    final String js = "window.__nativeFetch && window.__nativeFetch("
                            + JSONObject.quote(callbackId == null ? "" : callbackId) + ","
                            + JSONObject.quote(payload) + ")";
                    runOnUiThread(new Runnable() {
                        @Override public void run() {
                            if (webView != null) webView.evaluateJavascript(js, null);
                        }
                    });
                }
            }).start();
        }

        /** Открывает внешнюю ссылку (PDF статьи и т.п.) в браузере/просмотрщике. */
        @JavascriptInterface
        public void openUrl(String url) {
            if (url == null) return;
            String target = url.trim();
            if (target.startsWith("http://")) {
                target = "https://" + target.substring("http://".length());
            }
            if (!target.startsWith("https://")) {
                toast("Ссылку открыть нельзя");
                return;
            }
            final String finalTarget = target;
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW,
                                Uri.parse(finalTarget)));
                    } catch (Exception e) {
                        toast("Не удалось открыть ссылку");
                    }
                }
            });
        }

        /** Поделиться текстом (экспорт цитат). Большие данные — через shareFile. */
        @JavascriptInterface
        public void shareText(final String title, final String text) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try {
                        if (text != null && text.length() > 100000) {
                            toast("Текст слишком большой для отправки, "
                                    + "сохрани его файлом");
                            return;
                        }
                        Intent intent = new Intent(Intent.ACTION_SEND);
                        intent.setType("text/plain");
                        intent.putExtra(Intent.EXTRA_SUBJECT, title);
                        intent.putExtra(Intent.EXTRA_TEXT, text == null ? "" : text);
                        startActivity(Intent.createChooser(intent, title));
                    } catch (Exception e) {
                        toast("Не удалось поделиться");
                    }
                }
            });
        }

        /**
         * Поделиться файлом: пишет content (UTF-8) в cache/shared/<name>
         * и шарит через ApkProvider. Для резервной копии и больших экспортов.
         */
        @JavascriptInterface
        public void shareFile(final String name, final String content) {
            new Thread(new Runnable() {
                @Override public void run() {
                    try {
                        String safe = sanitizeFileName(name);
                        File dir = new File(getCacheDir(), "shared");
                        if (!dir.exists() && !dir.mkdirs()) {
                            throw new Exception("no cache dir");
                        }
                        File out = new File(dir, safe);
                        try (FileOutputStream fos = new FileOutputStream(out)) {
                            fos.write((content == null ? "" : content)
                                    .getBytes(StandardCharsets.UTF_8));
                            fos.getFD().sync();
                        }
                        final Uri uri = Uri.parse(PROVIDER + "shared/"
                                + Uri.encode(safe));
                        final String mime = mimeForName(safe);
                        final String title = safe;
                        runOnUiThread(new Runnable() {
                            @Override public void run() {
                                try {
                                    Intent intent = new Intent(Intent.ACTION_SEND);
                                    intent.setType(mime);
                                    intent.putExtra(Intent.EXTRA_STREAM, uri);
                                    intent.putExtra(Intent.EXTRA_SUBJECT, title);
                                    intent.setClipData(ClipData.newRawUri(title, uri));
                                    intent.addFlags(
                                            Intent.FLAG_GRANT_READ_URI_PERMISSION);
                                    startActivity(Intent.createChooser(intent, title));
                                } catch (Exception e) {
                                    toast("Не удалось поделиться файлом");
                                }
                            }
                        });
                    } catch (Exception e) {
                        toast("Не удалось подготовить файл");
                    }
                }
            }).start();
        }

        private String sanitizeFileName(String name) {
            String base = name == null ? "svecha.txt" : name.trim();
            int slash = Math.max(base.lastIndexOf('/'), base.lastIndexOf('\\'));
            if (slash >= 0) base = base.substring(slash + 1);
            base = base.replaceAll("[^A-Za-z0-9._-]", "_");
            while (base.startsWith(".")) base = base.substring(1);
            if (base.length() == 0) base = "svecha.txt";
            if (base.length() > 80) base = base.substring(base.length() - 80);
            return base;
        }

        private String mimeForName(String name) {
            String lower = name.toLowerCase(Locale.US);
            if (lower.endsWith(".json")) return "application/json";
            if (lower.endsWith(".txt") || lower.endsWith(".md")) return "text/plain";
            if (lower.endsWith(".png")) return "image/png";
            if (lower.endsWith(".apk")) {
                return "application/vnd.android.package-archive";
            }
            return "application/octet-stream";
        }

        /** Экран не гаснет только пока открыта читалка. */
        @JavascriptInterface
        public void setReaderActive(final boolean active) {
            readerActive = active;
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (active) {
                        getWindow().addFlags(
                                WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    } else {
                        getWindow().clearFlags(
                                WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    }
                }
            });
        }

        @JavascriptInterface
        public void setWidget(String title, String progress) {
            setWidget(title, progress, "", 0);
        }

        /** Виджет «Продолжить чтение»: клик открывает книгу на главе chapter. */
        @JavascriptInterface
        public void setWidget(String title, String sub, String bookId, int chapter) {
            SharedPreferences prefs = getSharedPreferences("widget", MODE_PRIVATE);
            prefs.edit()
                    .putString("title", title == null ? "" : title)
                    .putString("progress", sub == null ? "" : sub)
                    .putString("bookId", bookId == null ? "" : bookId)
                    .putInt("chapter", Math.max(0, chapter))
                    .apply();
            String key = title + "|" + sub + "|" + bookId + "|" + chapter;
            long now = System.currentTimeMillis();
            // Не перерисовываем виджет на каждую прокрутку страницы.
            if (!key.equals(lastWidgetKey) && now - lastWidgetRefreshAt >= 3000) {
                lastWidgetKey = key;
                lastWidgetRefreshAt = now;
                ContinueWidget.refresh(MainActivity.this);
            }
        }

        @JavascriptInterface
        public void speak(String text) {
            speak(text, "en");
        }

        /** Озвучка слова/фразы; lang — "ru", "en", "en-US" и т.п. */
        @JavascriptInterface
        public void speak(final String text, final String lang) {
            if (text == null || text.trim().length() == 0) return;
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (tts == null) {
                        pendingSpeakText = text;
                        pendingSpeakLang = lang;
                        tts = new TextToSpeech(MainActivity.this,
                                new TextToSpeech.OnInitListener() {
                            @Override public void onInit(int status) {
                                ttsReady = status == TextToSpeech.SUCCESS;
                                if (ttsReady && pendingSpeakText != null) {
                                    speakNow(pendingSpeakText, pendingSpeakLang);
                                } else if (!ttsReady) {
                                    toast("Озвучка недоступна на этом устройстве");
                                }
                                pendingSpeakText = null;
                                pendingSpeakLang = null;
                            }
                        });
                    } else if (!ttsReady) {
                        // Движок ещё инициализируется: запоминаем последнее слово.
                        pendingSpeakText = text;
                        pendingSpeakLang = lang;
                    } else {
                        speakNow(text, lang);
                    }
                }
            });
        }

        private void speakNow(String text, String lang) {
            if (tts == null) return;
            Locale locale = localeFor(lang);
            int result = tts.setLanguage(locale);
            if (result == TextToSpeech.LANG_MISSING_DATA
                    || result == TextToSpeech.LANG_NOT_SUPPORTED) {
                // Пробуем язык по умолчанию устройства, иначе честно сообщаем.
                int fallback = tts.setLanguage(Locale.getDefault());
                if (fallback == TextToSpeech.LANG_MISSING_DATA
                        || fallback == TextToSpeech.LANG_NOT_SUPPORTED) {
                    toast("Нет голосового пакета для этого языка");
                    return;
                }
            }
            tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "word");
        }

        private Locale localeFor(String lang) {
            if (lang == null || lang.trim().length() == 0) return Locale.ENGLISH;
            Locale locale = Locale.forLanguageTag(lang.trim().replace('_', '-'));
            if (locale.getLanguage().length() == 0) return Locale.ENGLISH;
            return locale;
        }

        @JavascriptInterface
        public void setReminders(boolean goalEnabled, boolean quoteEnabled,
                                 String goalText, String quoteText) {
            SharedPreferences prefs = getSharedPreferences("widget", MODE_PRIVATE);
            prefs.edit()
                    .putBoolean("goalEnabled", goalEnabled)
                    .putBoolean("quoteEnabled", quoteEnabled)
                    .putString("goalText", goalText == null ? "" : goalText)
                    .putString("quoteText", quoteText == null ? "" : quoteText)
                    .apply();
            // Разрешение спрашиваем только когда напоминания включают.
            if ((goalEnabled || quoteEnabled) && Build.VERSION.SDK_INT >= 33
                    && checkSelfPermission("android.permission.POST_NOTIFICATIONS")
                            != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(
                        new String[]{"android.permission.POST_NOTIFICATIONS"}, 7);
            }
            scheduleReminders(MainActivity.this);
        }

        @JavascriptInterface
        public void shareQuoteImage(final String title, final String text) {
            new Thread(new Runnable() {
                @Override public void run() {
                    try {
                        int w = 1080, h = 1080;
                        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
                        Canvas canvas = new Canvas(bmp);
                        canvas.drawColor(Color.BLACK);
                        Paint dots = new Paint(Paint.ANTI_ALIAS_FLAG);
                        dots.setColor(Color.WHITE);
                        for (int y = 40; y < h; y += 36) {
                            for (int x = 40; x < w; x += 36) {
                                float v = (float) Math.abs(Math.sin(x * 0.004 + y * 0.006));
                                dots.setAlpha((int) (30 + v * 90));
                                canvas.drawCircle(x, y, 2 + v * 4, dots);
                            }
                        }
                        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
                        paint.setColor(Color.WHITE);
                        paint.setTypeface(Typeface.SERIF);
                        paint.setTextSize(54);
                        int maxWidth = w - 160;
                        List<String> lines = wrapText(paint,
                                text == null ? "" : text, maxWidth);
                        int y = 300;
                        int maxLines = (820 - 300) / 72 + 1;
                        for (int i = 0; i < lines.size() && i < maxLines; i++) {
                            String line = lines.get(i);
                            if (i == maxLines - 1 && lines.size() > maxLines) {
                                line = ellipsize(paint, line + "…", maxWidth);
                            }
                            canvas.drawText(line, 80, y, paint);
                            y += 72;
                        }
                        paint.setTextSize(36);
                        paint.setColor(Color.LTGRAY);
                        canvas.drawText(ellipsize(paint,
                                title == null ? "" : title, maxWidth), 80, 960, paint);
                        String fileName = "shared-quote-"
                                + System.currentTimeMillis() + ".png";
                        File out = new File(getCacheDir(), fileName);
                        try (FileOutputStream fos = new FileOutputStream(out)) {
                            bmp.compress(Bitmap.CompressFormat.PNG, 100, fos);
                            fos.getFD().sync();
                        }
                        bmp.recycle();
                        final Uri uri = Uri.parse(PROVIDER + fileName);
                        runOnUiThread(new Runnable() {
                            @Override public void run() {
                                try {
                                    Intent intent = new Intent(Intent.ACTION_SEND);
                                    intent.setType("image/png");
                                    intent.putExtra(Intent.EXTRA_STREAM, uri);
                                    intent.setClipData(ClipData.newRawUri(title, uri));
                                    intent.addFlags(
                                            Intent.FLAG_GRANT_READ_URI_PERMISSION);
                                    startActivity(Intent.createChooser(intent, title));
                                } catch (Exception e) {
                                    toast("Не удалось поделиться картинкой");
                                }
                            }
                        });
                    } catch (Exception e) {
                        toast("Не удалось сделать картинку цитаты");
                    }
                }
            }).start();
        }

        /** Перенос по словам; слова длиннее строки режутся по символам. */
        private List<String> wrapText(Paint paint, String text, int maxWidth) {
            List<String> lines = new ArrayList<>();
            StringBuilder line = new StringBuilder();
            for (String rawWord : text.split("\\s+")) {
                String word = rawWord;
                while (paint.measureText(word) > maxWidth && word.length() > 1) {
                    int cut = paint.breakText(word, true, maxWidth, null);
                    if (cut <= 0) cut = 1;
                    if (line.length() > 0) {
                        lines.add(line.toString());
                        line = new StringBuilder();
                    }
                    lines.add(word.substring(0, cut));
                    word = word.substring(cut);
                }
                String trial = line.length() == 0 ? word : line + " " + word;
                if (paint.measureText(trial) > maxWidth && line.length() > 0) {
                    lines.add(line.toString());
                    line = new StringBuilder(word);
                } else {
                    line = new StringBuilder(trial);
                }
            }
            if (line.length() > 0) lines.add(line.toString());
            return lines;
        }

        private String ellipsize(Paint paint, String text, int maxWidth) {
            if (paint.measureText(text) <= maxWidth) return text;
            String value = text;
            while (value.length() > 1
                    && paint.measureText(value + "…") > maxWidth) {
                value = value.substring(0, value.length() - 1);
            }
            return value + "…";
        }

        /** Смена иконки: сначала включаем новый компонент, потом выключаем старые. */
        @JavascriptInterface
        public boolean setIconVariant(String variant) {
            try {
                PackageManager pm = getPackageManager();
                String[] names = {".MainActivity", ".IconBook", ".IconMoon"};
                String target = "book".equals(variant) ? ".IconBook"
                        : "moon".equals(variant) ? ".IconMoon" : ".MainActivity";
                pm.setComponentEnabledSetting(
                        new ComponentName(getPackageName(), getPackageName() + target),
                        PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
                        PackageManager.DONT_KILL_APP);
                for (String name : names) {
                    if (!name.equals(target)) {
                        pm.setComponentEnabledSetting(
                                new ComponentName(getPackageName(),
                                        getPackageName() + name),
                                PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                                PackageManager.DONT_KILL_APP);
                    }
                }
                return true;
            } catch (Exception e) {
                toast("Не удалось сменить иконку");
                return false;
            }
        }

        @JavascriptInterface
        public String getVersion() {
            try {
                PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
                return currentVersionCode() + "|" + info.versionName;
            } catch (Exception e) {
                return "0|?";
            }
        }

        @JavascriptInterface
        public void checkUpdate() {
            if (!updateChecking.compareAndSet(false, true)) return;
            new Thread(new Runnable() {
                @Override public void run() {
                    try {
                        HttpResult res = httpGetBytes(UPDATE_MANIFEST_URL,
                                UPDATE_HOSTS, MAX_MANIFEST_BYTES, 20000);
                        JSONObject manifest = new JSONObject(
                                decodeText(res.body, res.contentType));
                        int remoteCode = manifest.optInt("versionCode", 0);
                        if (remoteCode > currentVersionCode()) {
                            JSONObject o = result("available");
                            o.put("versionName", manifest.optString("versionName", ""));
                            o.put("apkUrl", manifest.optString("apkUrl", ""));
                            o.put("notes", manifest.optString("notes", ""));
                            sendUpdateResult(o);
                        } else {
                            sendUpdateResult(result("latest"));
                        }
                    } catch (Exception e) {
                        sendUpdateResult(errorResult(
                                "Не удалось проверить обновление: " + e.getMessage()));
                    } finally {
                        updateChecking.set(false);
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public void downloadUpdate(final String apkUrl) {
            if (!updateDownloading.compareAndSet(false, true)) {
                sendUpdateResult(result("downloading"));
                return;
            }
            new Thread(new Runnable() {
                @Override public void run() {
                    File tmp = null;
                    try {
                        if (apkUrl == null) throw new Exception("empty url");
                        validateHttps(new URL(apkUrl), UPDATE_HOSTS);
                        File base = getExternalFilesDir(null);
                        if (base == null) base = getFilesDir();
                        File dir = new File(base, "updates");
                        if (!dir.exists() && !dir.mkdirs()) {
                            throw new Exception("no updates dir");
                        }
                        tmp = new File(dir, "svecha-update.apk.tmp");
                        File apk = new File(dir, "svecha-update.apk");
                        long done = downloadToFile(apkUrl, tmp);
                        if (done <= 0) throw new Exception("empty download");
                        if (apk.exists() && !apk.delete()) {
                            throw new Exception("cannot replace old apk");
                        }
                        if (!tmp.renameTo(apk)) {
                            throw new Exception("cannot finish download");
                        }
                        tmp = null;
                        sendUpdateResult(result("installing"));
                        final File toInstall = apk;
                        runOnUiThread(new Runnable() {
                            @Override public void run() { installApk(toInstall); }
                        });
                    } catch (Exception e) {
                        if (tmp != null && tmp.exists()) tmp.delete();
                        sendUpdateResult(errorResult(
                                "Не удалось скачать обновление: " + e.getMessage()));
                    } finally {
                        updateDownloading.set(false);
                    }
                }
            }).start();
        }

        /** Скачивает APK во временный файл с проверкой статуса, размера и fsync. */
        private long downloadToFile(String startUrl, File tmp) throws Exception {
            String current = startUrl;
            for (int hop = 0; hop <= 5; hop++) {
                URL url = new URL(current);
                validateHttps(url, UPDATE_HOSTS);
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setConnectTimeout(15000);
                conn.setReadTimeout(30000);
                conn.setRequestProperty("User-Agent", "SvechaReader");
                conn.setInstanceFollowRedirects(false);
                try {
                    int code = conn.getResponseCode();
                    if (code >= 300 && code < 400) {
                        String location = conn.getHeaderField("Location");
                        if (location == null || location.length() == 0) {
                            throw new Exception("HTTP " + code + " without Location");
                        }
                        current = new URL(url, location).toString();
                        continue;
                    }
                    if (code < 200 || code >= 300) {
                        throw new Exception("HTTP " + code);
                    }
                    long total = conn.getContentLengthLong();
                    if (total > MAX_APK_BYTES) throw new Exception("apk too large");
                    long done = 0;
                    int lastPct = -1;
                    long lastSentAt = 0;
                    try (InputStream in = conn.getInputStream();
                         FileOutputStream out = new FileOutputStream(tmp)) {
                        byte[] buf = new byte[16384];
                        int n;
                        while ((n = in.read(buf)) > 0) {
                            out.write(buf, 0, n);
                            done += n;
                            if (done > MAX_APK_BYTES) {
                                throw new Exception("apk too large");
                            }
                            long now = System.currentTimeMillis();
                            if (total > 0) {
                                int pct = (int) Math.min(100, done * 100 / total);
                                if (pct != lastPct && pct % 5 == 0) {
                                    lastPct = pct;
                                    JSONObject o = result("downloading");
                                    o.put("percent", pct);
                                    sendUpdateResult(o);
                                }
                            } else if (now - lastSentAt > 1000) {
                                lastSentAt = now;
                                JSONObject o = result("downloading");
                                o.put("percent", -1);
                                o.put("bytes", done);
                                sendUpdateResult(o);
                            }
                        }
                        out.getFD().sync();
                    }
                    if (total > 0 && done != total) {
                        throw new Exception("download truncated: "
                                + done + " of " + total);
                    }
                    return done;
                } finally {
                    conn.disconnect();
                }
            }
            throw new Exception("too many redirects");
        }
    }

    private void installApk(final File apk) {
        if (apk == null || !apk.exists() || apk.length() == 0) {
            sendUpdateResult(errorResult("Файл обновления не найден"));
            return;
        }
        if (!getPackageManager().canRequestPackageInstalls()) {
            sendUpdateResult(result("install_permission"));
            try {
                Intent settings = new Intent(
                        Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + getPackageName()));
                startActivity(settings);
            } catch (Exception e) {
                try {
                    startActivity(new Intent(Settings.ACTION_SETTINGS));
                } catch (Exception ignored) {
                    toast("Разреши установку приложений для «Свечи» в настройках");
                }
            }
            return;
        }
        // PackageInstaller session: надёжнее, чем ACTION_VIEW с content://
        // (установщик MIUI зависал на чтении APK через провайдер).
        new Thread(new Runnable() {
            @Override public void run() {
                PackageInstaller installer = getPackageManager().getPackageInstaller();
                PackageInstaller.Session session = null;
                try {
                    PackageInstaller.SessionParams params =
                            new PackageInstaller.SessionParams(
                                    PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                    params.setAppPackageName(getPackageName());
                    int sessionId = installer.createSession(params);
                    session = installer.openSession(sessionId);
                    try (OutputStream out = session.openWrite("svecha.apk", 0, apk.length());
                         InputStream in = new FileInputStream(apk)) {
                        byte[] buf = new byte[65536];
                        int n;
                        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                        session.fsync(out);
                    }
                    Intent intent = new Intent(MainActivity.this, InstallReceiver.class);
                    int flags = PendingIntent.FLAG_UPDATE_CURRENT;
                    if (Build.VERSION.SDK_INT >= 31) flags |= PendingIntent.FLAG_MUTABLE;
                    PendingIntent pending = PendingIntent.getBroadcast(
                            MainActivity.this, sessionId, intent, flags);
                    session.commit(pending.getIntentSender());
                } catch (Exception e) {
                    if (session != null) {
                        try { session.abandon(); } catch (Exception ignored) {}
                    }
                    sendUpdateResult(errorResult(
                            "Не удалось начать установку: " + e.getMessage()));
                } finally {
                    if (session != null) session.close();
                }
            }
        }).start();
    }
}
