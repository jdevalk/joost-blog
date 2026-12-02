import type { APIRoute } from 'astro';

// Publishes the report's queries from data/cms-market-share/sql, so the method section can link to them.
const files = import.meta.glob('../../../../data/cms-market-share/sql/*.sql', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const queries = Object.fromEntries(
    Object.entries(files).map(([path, sql]) => [
        path
            .split('/')
            .pop()!
            .replace(/\.sql$/, ''),
        sql
    ])
);

export function getStaticPaths() {
    return Object.keys(queries).map((file) => ({ params: { file } }));
}

export const GET: APIRoute = ({ params }) => {
    return new Response(queries[params.file!], { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
