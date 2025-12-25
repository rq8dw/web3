import React, {useState} from "react";
import {Table} from "../table/Table";
import {Canvas} from "../canvas/Canvas";
import {useAddPointMutation, useGetPointsQuery} from "../../store/api/pointsApi";
import {useForm} from "react-hook-form";
import {useErrorVisibility} from "../../hooks/useErrorVisibility";
import {ServerErrorMessage} from "../errorMessage/ServerErrorMessage";
import {XField} from "../formFields/XField";
import {YField} from "../formFields/YField";
import {RField} from "../formFields/RField";
import "../../styles/style.css";

export function MainForm() {
    const [addPoint] = useAddPointMutation();
    const {data: points} = useGetPointsQuery();

    const {handleSubmit, control, reset, watch, formState: {errors}} = useForm({defaultValues: {x: "", y: "", r: ""}});

    const xShowError = useErrorVisibility(errors.x);
    const yShowError = useErrorVisibility(errors.y);
    const rShowError = useErrorVisibility(errors.r);

    const canvasHandlers = {addPoint};
    const [errorMessage, setErrorMessage] = useState("");

    const onSubmit = async (data) => {
        setErrorMessage("")
        try {
            await addPoint(data).unwrap();
        } catch (error) {
            if (error && error.data && error.data.message) {
                setErrorMessage(error.data.message);
            }
        }
    }

    const handleClearForm = () => {
        reset();
    }

    return (
        <div id="canvas_container">
            <div id="left_column">
                <form id="main_form" onSubmit={handleSubmit(onSubmit)}>
                    <XField
                        control={control}
                        xShowError={xShowError}
                        errors={errors}
                    />
                    <YField
                        control={control}
                        errors={errors}
                        yShowError={yShowError}
                    />
                    <RField
                        control={control}
                        rShowError={rShowError}
                        errors={errors}
                    />
                    <div id="button_container">
                        <button id="submit_button" type="submit">Подтвердить</button>
                        <button id="clear_form_button" type="button" onClick={handleClearForm}>Очистить форму</button>
                    </div>
                    <ServerErrorMessage errorMessage={errorMessage} />
                </form>
                <h3 id="history_header">История проверок</h3>
                <Table points={points || []}/>
            </div>
            <Canvas r={watch("r")} points={points || []} formHandlers={canvasHandlers}/>
        </div>
    );
}