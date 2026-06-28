import cors from "cors";
import express from "express";
import { durations, prices, servicePackages } from "./data.js";
import type {
  AppointmentRequest,
  EstimateRequest,
  PetSize,
  PetType,
  ServiceType
} from "../shared/types.js";

const app = express();
const port = Number(process.env.PORT ?? 5174);
const appointments: Array<AppointmentRequest & { id: string; createdAt: string }> = [];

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

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "pet-care-api" });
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

app.post("/api/appointments", (req, res) => {
  if (!isAppointmentRequest(req.body)) {
    res.status(400).json({ message: "请补全预约日期、联系人和电话。" });
    return;
  }

  const appointment = {
    ...req.body,
    id: `APT-${Date.now().toString(36).toUpperCase()}`,
    createdAt: new Date().toISOString()
  };
  appointments.push(appointment);

  res.status(201).json({
    id: appointment.id,
    message: "预约意向已收到，门店会在营业时间内电话确认档期。",
    estimate: createEstimate(appointment)
  });
});

app.get("/api/appointments", (_req, res) => {
  res.json(appointments);
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Pet care API running at http://127.0.0.1:${port}`);
});
