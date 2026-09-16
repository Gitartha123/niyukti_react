import { useState, useCallback, useRef, useEffect, type ChangeEvent } from 'react';
import { validateField } from '../utils/validation';

export type ValidationRule = {
    check: (val: any, allValues?: any) => boolean;
    message: string;
};

export type ValidationSchema<T> = {
    [K in keyof T]?: ValidationRule[];
};

export function useForm<T extends Record<string, any>>(
    initialValues: T,
    validationSchema: ValidationSchema<T>
) {
    const [values, setValues] = useState<T>(initialValues);
    const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
    
    const schemaRef = useRef(validationSchema);
    useEffect(() => {
        schemaRef.current = validationSchema;
    });

    const initialValuesRef = useRef(initialValues);

    const setFieldValue = useCallback((name: keyof T, value: any, validate = true) => {
        setValues((prev) => {
            const newValues = {
                ...prev,
                [name]: value
            };

            if (validate) {
                const rules = schemaRef.current[name];
                if (rules) {
                    const error = validateField(value, rules, newValues);
                    setErrors((prevErrors) => ({
                        ...prevErrors,
                        [name]: error || ""
                    }));
                } else {
                    setErrors((prevErrors) => ({
                        ...prevErrors,
                        [name]: ""
                    }));
                }
            }
            return newValues;
        });
    }, []);

    const handleChange = useCallback((
        e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFieldValue(name as keyof T, value);
    }, [setFieldValue]);

    const validateAll = useCallback(() => {
        const newErrors: Partial<Record<keyof T, string>> = {};
        let isValid = true;
        const schema = schemaRef.current;

        for (const key in schema) {
            const rules = schema[key as keyof T];
            if (rules) {
                const error = validateField(values[key as keyof T], rules, values);
                if (error) {
                    newErrors[key as keyof T] = error;
                    isValid = false;
                }
            }
        }

        setErrors(newErrors);
        return isValid;
    }, [values]);

    const setBackendErrors = useCallback((backendErrors: Record<string, string>) => {
        setErrors((prev) => ({ ...prev, ...backendErrors }));
    }, []);

    const resetForm = useCallback(() => {
        setValues(initialValuesRef.current);
        setErrors({});
    }, []);

    return {
        values,
        errors,
        handleChange,
        setFieldValue,
        validateAll,
        setBackendErrors,
        resetForm,
        setValues,
        setErrors
    };
}
