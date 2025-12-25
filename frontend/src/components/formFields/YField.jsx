import React from "react";
import {InputText} from "primereact/inputtext";
import {Controller} from "react-hook-form";

const floatPattern = /^-?((\d+(\.\d*)?)|(\.\d+))$/;

export function YField({control, errors, yShowError}) {
    return (
        <div id="choice_of_y">
            <div id="label_input_container">
                <span className="label_name">Введите Y:</span>
                <Controller
                    name="y"
                    control={control}
                    rules={{
                        required: "Координата Y обязательна",
                        validate: (value) => {
                            if (!value || value.trim() === "") {
                                return "Координата Y обязательна";
                            }
                            const num = Number(value);
                            if (isNaN(num)) return "Координата Y должна быть числом";
                            if (num < -5 || num > 3) return "Координата Y должна быть в диапазоне [-5; 3]";
                        }
                    }}
                    render={({field}) => (
                        <InputText
                            id="y"
                            name="y"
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
            {yShowError && errors.y && (
                <div className="error_base error show">{errors.y.message}</div>
            )}
        </div>
    );
}