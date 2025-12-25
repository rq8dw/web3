import React from "react";
import {Controller} from "react-hook-form";
import {InputText} from "primereact/inputtext";

const floatPattern = /^-?((\d+(\.\d*)?)|(\.\d+))$/;

export function XField({control, errors, xShowError}) {
    return (
        <div id="choice_of_x">
            <div id="label_input_container">
                <span className="label_name">Введите X:</span>
                <Controller
                    name="x"
                    control={control}
                    rules={{
                        required: "Координата X обязательна",
                        validate: (value) => {
                            if (!value || value.trim() === "") {
                                return "Координата X обязательна";
                            }
                            const num = Number(value);
                            if (isNaN(num)) return "Координата X должна быть числом";
                            if (num < -3 || num > 3) return "Координата X должна быть в диапазоне [-3; 3]";
                        }
                    }}
                    render={({field}) => (
                        <InputText
                            id="x"
                            name="x"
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
            {xShowError && errors.x && (
                <div className="error_base error show">{errors.x.message}</div>
            )}
        </div>
    );
}

