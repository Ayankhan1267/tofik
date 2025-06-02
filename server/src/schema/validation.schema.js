
export default (schema, value) => {
    const result = schema.validate(value)
    return {
        value: result.value,
        error: result.error
    }
}
