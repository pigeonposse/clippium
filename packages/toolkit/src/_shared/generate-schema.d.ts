declare module 'generate-schema' {
	type SchemaGenerator = (input: unknown) => Record<string, unknown>
	const generate: Record<'generic' | 'mysql' | 'json' | 'mongoose' | 'bigquery' | 'clickhouse', SchemaGenerator>
	export default generate
}
