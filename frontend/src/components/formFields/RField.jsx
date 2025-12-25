import React from "react";
import {Controller} from "react-hook-form";
import {InputText} from "primereact/inputtext";

const floatPattern = /^-?((\d+(\.\d*)?)|(\.\d+))$/;

export function RField({control, errors, rShowError}) {
    return (
        <div id="choice_of_r">
            <div id="label_input_container">
                <span className="label_name">Введите R:</span>
                <Controller
                    name="r"
                    control={control}
                    rules={{
                        required: "Радиус R обязателен",
                        validate: (value) => {
                            if (!value || value.trim() === "") {
                                return "Радиус R обязателен";
                            }
                            const num = Number(value);
                            if (isNaN(num)) return "Радиус R должен быть числом";
                            if (num < -3 || num > 3) return "Радиус R должен быть в диапазоне [-3; 3]";
                        }
                    }}
                    render={({field}) => (
                        <InputText
                            id="r"
                            name="r"
                            value={field.value ?? ""}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (value === "" || value === "-" || value === ".") {
                                    field.onChange(value);
                                    return;
                                }
                                if (floatPattern.test(value)) {
                                    field.onChange(value);
                                }
                            }}
                        />
                    )}
                />
            </div>
            {rShowError && errors.r && (
                <div className="error_base error show">{errors.r.message}</div>
            )}
        </div>
    );
}
