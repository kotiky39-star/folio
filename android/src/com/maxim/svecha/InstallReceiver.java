package com.maxim.svecha;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.widget.Toast;

/** Результат установки обновления через PackageInstaller, с понятными сообщениями. */
public class InstallReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, -1);
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent confirm = intent.getParcelableExtra(Intent.EXTRA_INTENT);
            if (confirm != null) {
                confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                try {
                    context.startActivity(confirm);
                } catch (Exception e) {
                    Toast.makeText(context,
                            "Не удалось открыть окно установки обновления",
                            Toast.LENGTH_LONG).show();
                }
            } else {
                Toast.makeText(context,
                        "Android не дал окно подтверждения установки. "
                                + "Попробуй ещё раз из настроек «Свечи»",
                        Toast.LENGTH_LONG).show();
            }
        } else if (status == PackageInstaller.STATUS_SUCCESS) {
            Toast.makeText(context, "«Свеча» обновлена", Toast.LENGTH_LONG).show();
        } else {
            Toast.makeText(context, messageFor(status), Toast.LENGTH_LONG).show();
        }
    }

    private String messageFor(int status) {
        switch (status) {
            case PackageInstaller.STATUS_FAILURE_ABORTED:
                return "Установка обновления отменена";
            case PackageInstaller.STATUS_FAILURE_BLOCKED:
                return "Установка заблокирована системой или политикой устройства";
            case PackageInstaller.STATUS_FAILURE_CONFLICT:
                return "Конфликт с уже установленной версией «Свечи»";
            case PackageInstaller.STATUS_FAILURE_INCOMPATIBLE:
                return "Эта версия «Свечи» несовместима с устройством";
            case PackageInstaller.STATUS_FAILURE_INVALID:
                return "Файл обновления повреждён. Скачай обновление ещё раз";
            case PackageInstaller.STATUS_FAILURE_STORAGE:
                return "Не хватает места для установки обновления";
            case PackageInstaller.STATUS_FAILURE_TIMEOUT:
                return "Установка обновления заняла слишком много времени";
            default:
                return "Не удалось установить обновление";
        }
    }
}
