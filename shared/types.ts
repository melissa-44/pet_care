export type PetType = "dog" | "cat";
export type PetSize = "small" | "medium" | "large";
export type ServiceType = "bath" | "spa" | "trim" | "style";

export interface ServicePackage {
  id: ServiceType | "cat" | "matting";
  icon: string;
  title: string;
  description: string;
  label: string;
  price: string;
}

export interface EstimateRequest {
  petType: PetType;
  petSize: PetSize;
  serviceType: ServiceType;
}

export interface EstimateResponse {
  price: number;
  duration: string;
}

export interface AppointmentRequest extends EstimateRequest {
  visitDate: string;
  contactName: string;
  phone: string;
}

export interface AppointmentResponse {
  id: string;
  message: string;
  estimate: EstimateResponse;
}
