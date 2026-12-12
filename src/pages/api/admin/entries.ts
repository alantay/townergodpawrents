import type { APIRoute } from "astro";
import { entries } from "../../../lib/admin/server";

export const prerender = false;

export const POST: APIRoute = ({ request }) => entries().post(request);
