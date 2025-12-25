package web.logic.core;

public class HitCheck {
    private final float x;
    private final float y;
    private final float r;

    public HitCheck(float x, float y, float r) {
        this.x = x;
        this.y = y;
        this.r = r;
    }

    public boolean wasThereHit() {
        float absR = Math.abs(r);
        return quarterCircleSecondQuadrant(absR) || rectangleFirstQuadrant(absR) || triangleThirdQuadrant(absR);
    }

    // Сектор круга во втором квадранте (верхний левый): центр (0,0), радиус R (от -R до R)
    private boolean quarterCircleSecondQuadrant(float absR) {
        if (x <= 0 && y >= 0) {
            return Math.sqrt(Math.pow(x, 2) + Math.pow(y, 2)) <= absR;
        }
        return false;
    }

    // Прямоугольник в первом квадранте (верхний правый): от (0,0) до (R, R/2)
    private boolean rectangleFirstQuadrant(float absR) {
        if (x >= 0 && y >= 0) {
            return (x <= absR) && (y <= absR / 2);
        }
        return false;
    }

    // Треугольник в третьем квадранте (нижний левый): от (0,0) до (-R/2, 0) и (0, -R/2)
    private boolean triangleThirdQuadrant(float absR) {
        if (x <= 0 && y <= 0) {
            return (x >= -absR / 2) && (y >= -absR / 2) && (x + y >= -absR / 2);
        }
        return false;
    }
}
