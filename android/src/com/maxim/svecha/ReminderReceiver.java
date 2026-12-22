package com.maxim.svecha;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;

/** Напоминание о цели чтения и цитата дня. */
public class ReminderReceiver extends BroadcastReceiver {
    private static final String CHANNEL_ID = "svecha";

    @Override
    public void onReceive(Context context, Intent intent) {
        String kind = intent.getStringExtra("kind");
        if (!"quote".equals(kind) && !"goal".equals(kind)) return;

        SharedPreferences prefs = context.getSharedPreferences("widget", Context.MODE_PRIVATE);
        String title;
        String text;
        if ("quote".equals(kind)) {
            if (!prefs.getBoolean("quoteEnabled", false)) return;
            title = "Цитата дня · Свеча";
            text = prefs.getString("quoteText", "Читать в темноте при свече.");
        } else {
            if (!prefs.getBoolean("goalEnabled", false)) return;
            title = "Цель чтения · Свеча";
            text = prefs.getString("goalText",
                    "Ещё есть время почитать сегодня. Открой книгу на 10 минут.");
        }

        // Следующее срабатывание планируем в любом случае.
        MainActivity.scheduleReminders(context);

        if (Build.VERSION.SDK_INT >= 33
                && context.checkSelfPermission("android.permission.POST_NOTIFICATIONS")
                        != PackageManager.PERMISSION_GRANTED) {
            return;
        }
        NotificationManager manager =
                (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        if (Build.VERSION.SDK_INT >= 26
                && manager.getNotificationChannel(CHANNEL_ID) == null) {
            manager.createNotificationChannel(new NotificationChannel(
                    CHANNEL_ID, "Свеча", NotificationManager.IMPORTANCE_DEFAULT));
        }
        Intent open = MainActivity.launchIntent(context);
        String bookId = prefs.getString("bookId", "");
        if (bookId != null && bookId.length() > 0) {
            open.putExtra("bookId", bookId);
            open.putExtra("chapter", prefs.getInt("chapter", 0));
        }
        PendingIntent pending = PendingIntent.getActivity(context,
                "quote".equals(kind) ? 2 : 1, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(context, CHANNEL_ID)
                : new Notification.Builder(context);
        Notification notification = builder
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setContentIntent(pending)
                .setAutoCancel(true)
                .build();
        manager.notify("quote".equals(kind) ? 2 : 1, notification);
    }
}
