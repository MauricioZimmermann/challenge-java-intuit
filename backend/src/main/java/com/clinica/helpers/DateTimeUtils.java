package com.clinica.helpers;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

public class DateTimeUtils {

    public static boolean isWithinCancellationWindow(LocalDateTime fechaTurno) {
        long horasPasadas = ChronoUnit.HOURS.between(fechaTurno, LocalDateTime.now());
        return horasPasadas >= 0 && horasPasadas <= 24;
    }
}
