import cors from "cors";
import express from "express";
import { durations, prices, servicePackages } from "./data.js";
import { requirePool } from "./db.js";
import type {
  AppointmentRequest,
  EstimateRequest,
  PetSize,
  PetType,
  ServiceType
} from "../shared/types.js";

const app = express();
const port = Number(process.env.PORT ?? 5174);

const petTypes: PetType[] = ["dog", "cat"];
const petSizes: PetSize[] = ["small", "medium", "large"];
const serviceTypes: ServiceType[] = ["bath", "spa", "trim", "style"];

app.use(cors());
app.use(express.json());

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

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "pet-care-api",
    database: Boolean(process.env.DATABASE_URL)
  });
});

app.get("/api/services", (_req, res) => {
  res.json(servicePackages);
});

app.post("/api/estimate", (req, res) => {
  if (!isEstimateRequest(req.body)) {
    res.status(400).json({ message: "请选择有效的宠物类型、体型和服务。" });
    return;
  }

  res.json(createEstimate(req.body));
});

app.post("/api/appointments", async (req, res) => {
  if (!isAppointmentRequest(req.body)) {
    res.status(400).json({ message: "请补全预约日期、联系人和电话。" });
    return;
  }

  const estimate = createEstimate(req.body);
  const appointmentCode = createAppointmentCode();

  try {
    const db = requirePool();
    const result = await db.query<{ appointment_code: string }>(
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
        req.body.petType,
        req.body.petSize,
        req.body.serviceType,
        req.body.visitDate,
        req.body.contactName.trim(),
        req.body.phone.trim(),
        estimate.price,
        estimate.duration
      ]
    );

    res.status(201).json({
      id: result.rows[0].appointment_code,
      message: "预约意向已收到，门店会在营业时间内电话确认档期。",
      estimate
    });
  } catch (error) {
    console.error("Failed to create appointment", error);
    res.status(503).json({ message: "预约暂时无法保存，请稍后再试。" });
  }
});

app.get("/api/appointments", async (_req, res) => {
  try {
    const db = requirePool();
    const result = await db.query(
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

    res.json(result.rows);
  } catch (error) {
    console.error("Failed to list appointments", error);
    res.status(503).json({ message: "预约列表暂时无法读取，请稍后再试。" });
  }
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Pet care API running at http://127.0.0.1:${port}`);
});
