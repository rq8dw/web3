import React, {useRef, useEffect, useState} from "react";
import {canvasSize, center, drawPointOnCoordinatePlane, redraw} from "../../utility/canvas";
import {useErrorVisibility} from "../../hooks/useErrorVisibility";
import "../../styles/style.css";

export function Canvas({r, points, formHandlers}) {
    const {addPoint} = formHandlers;
    const [errorMessage, setErrorMessage] = useState(null);
    const showError = useErrorVisibility(errorMessage);
    const canvasRef = useRef(null);

    const showCanvasError = (message) => {
        setErrorMessage(null);
        setTimeout(() => {
            setErrorMessage(message)
        }, 10);
    };

    const handleCanvasClick = (event, canvasRef, r) => {
        if (r === null || r === "" || isNaN(r)) {
            showCanvasError("Нужно сначала ввести радиус");
            return null;
        }
        const rNum = Number(r);
        if (rNum < -3 || rNum > 3) {
            showCanvasError("Радиус R должен быть в диапазоне [-3; 3]");
            return null;
        }
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const gridCellsPerRadius = 2;
        const scale = (canvasSize / 2) / (Math.abs(rNum) * gridCellsPerRadius);
        const offset = 2;
        const x_px = event.clientX - rect.left - offset;
        const y_px = event.clientY - rect.top - offset;
        const realX = (x_px - center) / scale;
        const realY = -((y_px - center) / scale);
        const x = parseFloat(realX.toFixed(4));
        const y = parseFloat(realY.toFixed(4));
        if (x < -3 || x > 3) {
            showCanvasError("Координата X должна быть в диапазоне [-3; 3]");
            return null;
        }
        if (y < -5 || y > 3) {
            showCanvasError("Координата Y должна быть в диапазоне [-5; 3]");
            return null;
        }
        return {x, y};
    };

    const sendCanvasClick = async (event) => {
        const result = handleCanvasClick(event, canvasRef, r);
        if (!result) return;
        const {x, y} = result;
        try {
            await addPoint({x, y, r}).unwrap();
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        try {
            const rNum = r === "" || r === null ? null : Number(r);
            if (rNum !== null && !isNaN(rNum) && rNum !== 0) {
                redraw(rNum, ctx);
                
                if (points.length > 0) {
                    const gridCellsPerRadius = 2;
                    const scale = (canvasSize / 2) / (Math.abs(rNum) * gridCellsPerRadius);
                    points.filter(p => Math.abs(p.r - rNum) < 0.001).forEach((p) => drawPointOnCoordinatePlane(ctx, p.x, p.y, p.hit, scale));
                }
            } else {
                redraw(null, ctx);
            }
        } catch (error) {
            console.error("Ошибка при отрисовке canvas:", error);
            redraw(null, ctx);
        }
    }, [r, points]);

    return (
        <div id="main_canvas">
            <canvas ref={canvasRef} width="400" height="400" onClick={sendCanvasClick}></canvas>
            <div className="error_container">
                {errorMessage && (
                    <div id="canvas_error" className={`error_base ${showError ? 'show' : ''}`}> {errorMessage} </div>
                )}
            </div>
        </div>
    );
}

