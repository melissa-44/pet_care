import type { PetSize, PetType, ServicePackage, ServiceType } from "../shared/types.js";

export const prices: Record<PetType, Record<PetSize, Record<ServiceType, number>>> = {
  dog: {
    small: { bath: 128, spa: 198, trim: 238, style: 328 },
    medium: { bath: 168, spa: 258, trim: 318, style: 428 },
    large: { bath: 238, spa: 338, trim: 428, style: 568 }
  },
  cat: {
    small: { bath: 228, spa: 298, trim: 328, style: 428 },
    medium: { bath: 258, spa: 338, trim: 388, style: 498 },
    large: { bath: 298, spa: 398, trim: 458, style: 588 }
  }
};

export const durations: Record<ServiceType, string> = {
  bath: "预计 45-60 分钟。到店后护理师会根据毛结、毛量和宠物状态确认最终方案。",
  spa: "预计 60-80 分钟。包含舒缓护理，适合换季皮毛干燥或需要留香的宠物。",
  trim: "预计 80-110 分钟。包含局部修剪，适合保持清爽但不改变整体造型。",
  style: "预计 120-160 分钟。护理师会先沟通脸型、身形比例和主人偏好。"
};

export const servicePackages: ServicePackage[] = [
  {
    id: "bath",
    icon: "浴",
    title: "基础洗护",
    description: "温和清洁、低噪吹干、梳理浮毛，适合日常维持干净蓬松。",
    label: "小型犬起",
    price: "¥128"
  },
  {
    id: "spa",
    icon: "护",
    title: "香氛 SPA",
    description: "加入皮毛舒缓护理和香氛留香，适合换季干燥与毛发暗淡。",
    label: "小型犬起",
    price: "¥198"
  },
  {
    id: "trim",
    icon: "剪",
    title: "洗护加修剪",
    description: "脸部、脚底、腹底和局部线条修整，清爽不改变原有造型。",
    label: "小型犬起",
    price: "¥238"
  },
  {
    id: "style",
    icon: "型",
    title: "精修造型",
    description: "按品种、脸型与主人偏好设计轮廓，适合泰迪、比熊、雪纳瑞等。",
    label: "小型犬起",
    price: "¥328"
  },
  {
    id: "cat",
    icon: "猫",
    title: "猫咪安静洗护",
    description: "预约制独立时段，减少同场宠物干扰，优先低刺激清洁与吹干。",
    label: "短毛猫起",
    price: "¥228"
  },
  {
    id: "matting",
    icon: "结",
    title: "毛结处理",
    description: "先评估皮肤状态和毛结程度，再选择开结、局部剃除或护理建议。",
    label: "按时计费",
    price: "¥60/30min"
  }
];
