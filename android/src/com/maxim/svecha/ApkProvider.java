package com.maxim.svecha;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;
import java.util.List;
import java.util.Locale;

/**
 * Отдаёт наружу только точные файлы:
 *  - content://…/svecha-update.apk          — скачанное обновление;
 *  - content://…/shared-quote[-<ts>].png    — картинка цитаты из cache;
 *  - content://…/shared/<name>              — файл из cache/shared (shareFile).
 * Произвольные пути не обслуживаются.
 */
public class ApkProvider extends ContentProvider {

    private File fileFor(Uri uri) throws FileNotFoundException {
        List<String> segments = uri.getPathSegments();
        if (segments == null || segments.isEmpty()) {
            throw new FileNotFoundException(uri.toString());
        }
        if (segments.size() == 1) {
            String name = segments.get(0);
            if ("svecha-update.apk".equals(name)) {
                File base = getContext().getExternalFilesDir(null);
                if (base == null) base = getContext().getFilesDir();
                return new File(new File(base, "updates"), "svecha-update.apk");
            }
            if (name.matches("shared-quote(-[0-9]+)?\\.png")) {
                return new File(getContext().getCacheDir(), name);
            }
            throw new FileNotFoundException(uri.toString());
        }
        if (segments.size() == 2 && "shared".equals(segments.get(0))) {
            String name = segments.get(1);
            if (!name.matches("[A-Za-z0-9._-]+") || name.contains("..")) {
                throw new FileNotFoundException(uri.toString());
            }
            return new File(new File(getContext().getCacheDir(), "shared"), name);
        }
        throw new FileNotFoundException(uri.toString());
    }

    @Override
    public boolean onCreate() { return true; }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode)
            throws FileNotFoundException {
        if (mode != null && (mode.contains("w") || mode.contains("a"))) {
            throw new FileNotFoundException("read-only: " + uri);
        }
        File file = fileFor(uri);
        if (!file.isFile()) throw new FileNotFoundException(uri.toString());
        return ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection,
                        String[] selectionArgs, String sortOrder) {
        String[] columns = projection != null && projection.length > 0
                ? projection
                : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor cursor = new MatrixCursor(columns);
        try {
            File file = fileFor(uri);
            if (!file.isFile()) return cursor;
            Object[] row = new Object[columns.length];
            for (int i = 0; i < columns.length; i++) {
                if (OpenableColumns.DISPLAY_NAME.equals(columns[i])) {
                    row[i] = file.getName();
                } else if (OpenableColumns.SIZE.equals(columns[i])) {
                    row[i] = file.length();
                } else {
                    row[i] = null;
                }
            }
            cursor.addRow(row);
        } catch (FileNotFoundException ignored) {
            // пустой курсор для отсутствующего/запрещённого файла
        }
        return cursor;
    }

    @Override
    public String getType(Uri uri) {
        String name = uri.getLastPathSegment();
        if (name == null) return "application/octet-stream";
        String lower = name.toLowerCase(Locale.US);
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".txt") || lower.endsWith(".md")) return "text/plain";
        if (lower.endsWith(".apk")) {
            return "application/vnd.android.package-archive";
        }
        return "application/octet-stream";
    }

    @Override
    public Uri insert(Uri uri, ContentValues values) { return null; }

    @Override
    public int delete(Uri uri, String selection, String[] selectionArgs) { return 0; }

    @Override
    public int update(Uri uri, ContentValues values, String selection,
                      String[] selectionArgs) { return 0; }
}
