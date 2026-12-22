package com.maxim.svecha;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

/** Виджет «Продолжить чтение»: весь виджет кликабелен, открывает книгу на главе. */
public class ContinueWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) updateOne(context, manager, id);
    }

    public static void refresh(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(
                new ComponentName(context, ContinueWidget.class));
        for (int id : ids) updateOne(context, manager, id);
    }

    private static void updateOne(Context context, AppWidgetManager manager, int id) {
        SharedPreferences prefs = context.getSharedPreferences("widget", Context.MODE_PRIVATE);
        RemoteViews views = new RemoteViews(context.getPackageName(),
                R.layout.widget_continue);
        views.setTextViewText(R.id.widget_title,
                prefs.getString("title", "Открой книгу"));
        views.setTextViewText(R.id.widget_progress,
                prefs.getString("progress", "Классика офлайн"));

        Intent intent = MainActivity.launchIntent(context);
        String bookId = prefs.getString("bookId", "");
        if (bookId != null && bookId.length() > 0) {
            intent.putExtra("bookId", bookId);
            intent.putExtra("chapter", prefs.getInt("chapter", 0));
            // Уникальный data, чтобы PendingIntent не склеивался с обычным запуском.
            intent.setData(android.net.Uri.parse("svecha://book/" + bookId));
        }
        PendingIntent pending = PendingIntent.getActivity(context, 10, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        views.setOnClickPendingIntent(R.id.widget_root, pending);
        views.setOnClickPendingIntent(R.id.widget_title, pending);
        views.setOnClickPendingIntent(R.id.widget_progress, pending);
        manager.updateAppWidget(id, views);
    }
}
