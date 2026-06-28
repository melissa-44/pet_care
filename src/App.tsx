import { FormEvent, useEffect, useMemo, useState } from "react";
import heroImage from "../assets/pet-spa-hero.png";
import type {
  AppointmentResponse,
  EstimateResponse,
  PetSize,
  PetType,
  ServicePackage,
  ServiceType
} from "../shared/types";

const fallbackServices: ServicePackage[] = [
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
  }
];

const defaultContact = {
  name: "小汐",
  phone: "17012345678"
};

const fallbackEstimate: EstimateResponse = {
  price: 128,
  duration: "预计 45-60 分钟。到店后护理师会根据毛结、毛量和宠物状态确认最终方案。"
};

function getTomorrow() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split("T")[0];
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });

  if (!response.ok) {
    const error = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(error?.message ?? "请求失败，请稍后再试。");
  }

  return response.json() as Promise<T>;
}

export default function App() {
  const [petType, setPetType] = useState<PetType>("dog");
  const [petSize, setPetSize] = useState<PetSize>("small");
  const [serviceType, setServiceType] = useState<ServiceType>("bath");
  const [visitDate, setVisitDate] = useState(getTomorrow);
  const [contactName, setContactName] = useState(defaultContact.name);
  const [phone, setPhone] = useState(defaultContact.phone);
  const [services, setServices] = useState<ServicePackage[]>(fallbackServices);
  const [estimate, setEstimate] = useState<EstimateResponse>(fallbackEstimate);
  const [status, setStatus] = useState("后端连接中...");
  const [confirmation, setConfirmation] = useState<AppointmentResponse | null>(null);

  const estimatePayload = useMemo(
    () => ({ petType, petSize, serviceType }),
    [petType, petSize, serviceType]
  );

  useEffect(() => {
    let ignore = false;

    requestJson<ServicePackage[]>("/api/services")
      .then((data) => {
        if (!ignore) {
          setServices(data);
          setStatus("已连接门店后端");
        }
      })
      .catch(() => {
        if (!ignore) {
          setStatus("后端未连接，正在显示本地示例数据");
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;

    requestJson<EstimateResponse>("/api/estimate", {
      method: "POST",
      body: JSON.stringify(estimatePayload)
    })
      .then((data) => {
        if (!ignore) {
          setEstimate(data);
          setStatus("已连接门店后端");
        }
      })
      .catch(() => {
        if (!ignore) {
          setStatus("后端未连接，正在显示本地示例数据");
        }
      });

    return () => {
      ignore = true;
    };
  }, [estimatePayload]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setConfirmation(null);

    try {
      const result = await requestJson<AppointmentResponse>("/api/appointments", {
        method: "POST",
        body: JSON.stringify({
          ...estimatePayload,
          visitDate,
          contactName,
          phone
        })
      });
      setConfirmation(result);
      setStatus("预约意向提交成功");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "提交失败，请稍后再试。");
    }
  }

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="沐爪宠物洗护首页">
          <span className="brand-mark">爪</span>
          <span>沐爪宠物洗护</span>
        </a>
        <nav className="nav" aria-label="主导航">
          <a href="#booking">预约</a>
          <a href="#services">套餐</a>
          <a href="#process">流程</a>
          <a href="#team">护理师</a>
          <a href="#contact">到店</a>
        </nav>
        <a className="call-btn" href="tel:021-88668866">电话预约</a>
      </header>

      <section id="top" className="hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(22, 44, 40, 0.83) 0%, rgba(22, 44, 40, 0.66) 34%, rgba(22, 44, 40, 0.18) 66%, rgba(22, 44, 40, 0.04) 100%), url(${heroImage})` }}>
        <div className="hero-content">
          <p className="eyebrow">一宠一浴位 · 可视洗护 · 低压吹干</p>
          <h1>让每一次洗护，都像被温柔接住。</h1>
          <p>为猫狗提供洗澡、修剪、深层护理和造型服务。我们按体型、毛量与性格安排护理节奏，减少等待和应激。</p>
          <div className="hero-actions">
            <a className="primary-btn" href="#booking">立即预约</a>
            <a className="ghost-btn" href="#services">查看套餐</a>
          </div>
          <div className="hero-stats" aria-label="门店服务数据">
            <div className="stat"><strong>45min</strong><span>小型犬快洗起</span></div>
            <div className="stat"><strong>1:1</strong><span>专属护理师跟进</span></div>
            <div className="stat"><strong>98%</strong><span>老客复购满意度</span></div>
          </div>
        </div>
      </section>

      <main>
        <section id="booking" className="booking-band">
          <div className="section-inner">
            <div className="booking-panel">
              <form aria-label="预约估价表单" onSubmit={handleSubmit}>
                <div className="section-title">
                  <h2>先估价，再预约</h2>
                  <p>{status}</p>
                </div>
                <div className="field-grid">
                  <label>
                    宠物类型
                    <select value={petType} onChange={(event) => setPetType(event.target.value as PetType)}>
                      <option value="dog">狗狗</option>
                      <option value="cat">猫咪</option>
                    </select>
                  </label>
                  <label>
                    体型
                    <select value={petSize} onChange={(event) => setPetSize(event.target.value as PetSize)}>
                      <option value="small">小型</option>
                      <option value="medium">中型</option>
                      <option value="large">大型</option>
                    </select>
                  </label>
                  <label>
                    服务
                    <select value={serviceType} onChange={(event) => setServiceType(event.target.value as ServiceType)}>
                      <option value="bath">基础洗护</option>
                      <option value="spa">香氛 SPA</option>
                      <option value="trim">洗护加修剪</option>
                      <option value="style">精修造型</option>
                    </select>
                  </label>
                  <label>
                    期望日期
                    <input type="date" value={visitDate} onChange={(event) => setVisitDate(event.target.value)} />
                  </label>
                  <label>
                    联系人
                    <input value={contactName} onChange={(event) => setContactName(event.target.value)} placeholder="请输入称呼" required />
                  </label>
                  <label>
                    联系电话
                    <input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="请输入手机号" required />
                  </label>
                </div>
                <button className="primary-btn submit-btn" type="submit">提交预约意向</button>
              </form>
              <aside className="estimate" aria-live="polite">
                <div>
                  <small>参考价格</small>
                  <strong>¥{estimate.price}</strong>
                </div>
                <p>{estimate.duration}</p>
                {confirmation ? (
                  <p className="confirmation">{confirmation.id} · {confirmation.message}</p>
                ) : (
                  <a className="primary-btn" href="tel:021-88668866">拨打门店确认档期</a>
                )}
              </aside>
            </div>
          </div>
        </section>

        <section id="services">
          <div className="section-inner">
            <div className="section-title">
              <h2>常用洗护套餐</h2>
              <p>套餐数据来自后端接口，后端不可用时自动显示本地备用内容。</p>
            </div>
            <div className="service-grid">
              {services.map((service) => (
                <article className="service-card" key={service.id}>
                  <div className="icon-box">{service.icon}</div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <div className="price-row"><span>{service.label}</span><strong>{service.price}</strong></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="process" className="process">
          <div className="section-inner">
            <div className="section-title">
              <h2>四步完成一次安心洗护</h2>
              <p>每只宠物都有自己的节奏，我们会把护理过程拆小，减少紧张。</p>
            </div>
            <div className="timeline">
              {["到店评估", "分区清洁", "低压吹干", "复查交付"].map((title, index) => (
                <div className="step" key={title}>
                  <span className="step-num">{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{["确认皮肤、毛结、耳道和情绪状态，提前沟通禁忌与偏好。", "使用温和产品清洗，敏感部位降低水压并缩短停留时间。", "分阶段吹干和梳理，尽量避免高噪音长时间直吹。", "检查脚垫、指甲和毛发状态，并给出居家护理建议。"][index]}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="team">
          <div className="section-inner split">
            <div>
              <div className="section-title">
                <h2>护理师会记住它的小习惯</h2>
                <p>预约记录会保留毛发状态、敏感点和喜欢的安抚方式。</p>
              </div>
              <ul className="promise-list">
                <li><span className="check">✓</span><div><strong>可视洗护区</strong><br />等候区能看到主要操作区，过程更放心。</div></li>
                <li><span className="check">✓</span><div><strong>一宠一消毒</strong><br />浴缸、台面、梳具在每次服务后清洁消毒。</div></li>
                <li><span className="check">✓</span><div><strong>不强制硬控</strong><br />明显紧张时先暂停安抚，再调整护理方式。</div></li>
              </ul>
            </div>
            <div className="team-grid">
              {[
                ["林一然", "8 年犬只造型经验，擅长圆脸精修、比熊和贵宾犬线条管理。", "精修造型"],
                ["周晚晴", "猫咪洗护专员，熟悉短毛猫、长毛猫的低刺激清洁流程。", "猫咪洗护"],
                ["陈若木", "专注皮毛护理和毛结处理，能给出换季梳理与洗护周期建议。", "皮毛护理"],
                ["预约提醒", "建议洗护前 2 小时少量进食；有皮肤病、手术恢复或疫苗期请提前告知。", "健康优先"]
              ].map(([name, text, tag]) => (
                <article className="team-card" key={name}>
                  <h3>{name}</h3>
                  <p>{text}</p>
                  <div className="tag-row"><span className="tag">{tag}</span><span className="tag">预约制</span></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="reviews">
          <div className="section-inner">
            <div className="section-title">
              <h2>老客的真实反馈</h2>
              <p>我们更在意宠物回家后的状态：干净、放松、没有过度疲惫。</p>
            </div>
            <div className="review-grid">
              <article className="review-card"><p>“我家小狗很怕吹风，护理师分了几次慢慢吹，回家后没有躲起来。”</p><strong>可乐家长</strong></article>
              <article className="review-card"><p>“比熊脸修得很自然，不是模板脸。还提醒我耳朵有点潮，挺细心。”</p><strong>糯米家长</strong></article>
              <article className="review-card"><p>“猫咪洗完没有炸毛，接的时候还在毛巾上趴着，安心很多。”</p><strong>豆包家长</strong></article>
            </div>
          </div>
        </section>

        <section id="contact" className="contact">
          <div className="section-inner">
            <div className="section-title">
              <h2>来店前先留一个档期</h2>
              <p>周末和节假日建议提前 1-2 天预约。支持电话确认、到店咨询和会员储值。</p>
            </div>
            <div className="contact-grid">
              <div className="contact-item"><span>门店地址</span><p>上海市徐汇区梧桐路 88 号 1F</p></div>
              <div className="contact-item"><span>营业时间</span><p>周一至周日 10:00-20:30</p></div>
              <div className="contact-item"><span>预约电话</span><p><a href="tel:021-88668866">021-8866-8866</a></p></div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="footer-inner">
          <span>© 2026 沐爪宠物洗护</span>
          <span>React + TypeScript + Express</span>
        </div>
      </footer>
    </>
  );
}
