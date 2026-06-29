import type { Config, Context } from "@netlify/functions";
import pg from "pg";
import { durations, prices, servicePackages } from "../../server/data.js";
import type {
  AppointmentRequest,
  EstimateRequest,
  PetSize,
  PetType,
  ServiceType
} from "../../shared/types.js";

declare const Netlify:
  | {
      env: {
        get(key: string): string | undefined;
      };
    }
  | undefined;

const petTypes: PetType[] = ["dog", "cat"];
const petSizes: PetSize[] = ["small", "medium", "large"];
const serviceTypes: ServiceType[] = ["bath", "spa", "trim", "style"];

function json(data: unknown, init?: ResponseInit) {
  return Response.json(data, init);
}

function getDatabaseUrl() {
  if (typeof Netlify === "undefined") {
    return undefined;
  }

  return Netlify.env.get("DATABASE_URL");
}

function createPool() {
  const databaseUrl = getDatabaseUrl();

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured");
  }

  return new pg.Pool({
    connectionString: databaseUrl,
    max: 1,
    ssl: databaseUrl.includes("supabase.com")
      ? {
          rejectUnauthorized: false
        }
      : undefined
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isEstimateRequest(body: unknown): body is EstimateRequest {
  if (!isRecord(body)) {
    return false;
  }

  return (
    petTypes.includes(body.petType as PetType) &&
    petSizes.includes(body.petSize as PetSize) &&
    serviceTypes.includes(body.serviceType as ServiceType)
  );
}

function isAppointmentRequest(body: unknown): body is AppointmentRequest {
  if (!isRecord(body)) {
    return false;
  }

  return (
    isEstimateRequest(body) &&
    typeof body.visitDate === "string" &&
    body.visitDate.length > 0 &&
    typeof body.contactName === "string" &&
    body.contactName.trim().length > 0 &&
    typeof body.phone === "string" &&
    body.phone.trim().length > 0
  );
}

function createEstimate({ petType, petSize, serviceType }: EstimateRequest) {
  return {
    price: prices[petType][petSize][serviceType],
    duration: durations[serviceType]
  };
}

function createAppointmentCode() {
  return `APT-${Date.now().toString(36).toUpperCase()}`;
}

async function readJson(req: Request) {
  return req.json().catch(() => null);
}

async function createAppointment(req: Request) {
  const body = await readJson(req);

  if (!isAppointmentRequest(body)) {
    return json({ message: "请补全预约日期、联系人和电话。" }, { status: 400 });
  }

  const estimate = createEstimate(body);
  const appointmentCode = createAppointmentCode();
  const pool = createPool();

  try {
    const result = await pool.query<{ appointment_code: string }>(
      `insert into public.appointments (
        appointment_code,
        pet_type,
        pet_size,
        service_type,
        visit_date,
        contact_name,
        phone,
        estimate_price,
        estimate_duration
      ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      returning appointment_code`,
      [
        appointmentCode,
        body.petType,
        body.petSize,
        body.serviceType,
        body.visitDate,
        body.contactName.trim(),
        body.phone.trim(),
        estimate.price,
        estimate.duration
      ]
    );

    return json(
      {
        id: result.rows[0].appointment_code,
        message: "预约意向已收到，门店会在营业时间内电话确认档期。",
        estimate
      },
      { status: 201 }
    );
  } finally {
    await pool.end();
  }
}

async function listAppointments() {
  const pool = createPool();

  try {
    const result = await pool.query(
      `select
        appointment_code as "id",
        pet_type as "petType",
        pet_size as "petSize",
        service_type as "serviceType",
        visit_date as "visitDate",
        contact_name as "contactName",
        phone,
        estimate_price as "estimatePrice",
        estimate_duration as "estimateDuration",
        created_at as "createdAt"
      from public.appointments
      order by created_at desc
      limit 100`
    );

    return json(result.rows);
  } finally {
    await pool.end();
  }
}

async function estimate(req: Request) {
  const body = await readJson(req);

  if (!isEstimateRequest(body)) {
    return json({ message: "请选择有效的宠物类型、体型和服务。" }, { status: 400 });
  }

  return json(createEstimate(body));
}

export default async (req: Request, _context: Context) => {
  const pathname = new URL(req.url).pathname;

  try {
    if (pathname === "/api/health" && req.method === "GET") {
      return json({
        ok: true,
        service: "pet-care-api",
        database: Boolean(getDatabaseUrl())
      });
    }

    if (pathname === "/api/services" && req.method === "GET") {
      return json(servicePackages);
    }

    if (pathname === "/api/estimate" && req.method === "POST") {
      return estimate(req);
    }

    if (pathname === "/api/appointments" && req.method === "POST") {
      return createAppointment(req);
    }

    if (pathname === "/api/appointments" && req.method === "GET") {
      return listAppointments();
    }

    return json({ message: "接口不存在。" }, { status: 404 });
  } catch (error) {
    console.error("Netlify API function failed", error);
    return json({ message: "服务暂时不可用，请稍后再试。" }, { status: 503 });
  }
};

export const config: Config = {
  path: "/api/*"
};
