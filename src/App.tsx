import { useEffect, useState } from "react";
const monthNames = [
  "Январь", "Февраль", "Март", "Апрель",
  "Май", "Июнь", "Июль", "Август",
  "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];

const weekDays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
import {
  Home, ClipboardList, CalendarDays, UserRound,
  ListChecks, MessageCircle, Bot, Plus, Bell,
  Mic, CheckCircle2, Package, Trash2, Pencil,
  X, Save, ArrowLeft
} from "lucide-react";

type Order = {
  id: string;
  name: string;
  phone: string;
  date: string;
  time: string;
  address: string;
  description: string;
  price: number;
  deposit: number;
  status: string;
  notes: string;
};

const sections = [
  { id: "home", name: "Главная", icon: Home },
  { id: "orders", name: "Заказы", icon: ClipboardList },
  { id: "calendar", name: "Календарь", icon: CalendarDays },
  { id: "personal", name: "Личные дела", icon: UserRound },
  { id: "tasks", name: "Общие задачи", icon: ListChecks },
  { id: "whatsapp", name: "WhatsApp", icon: MessageCircle },
  { id: "ai", name: "AI-помощник", icon: Bot }
];

const initialOrders: Order[] = [
  {
    id: "1",
    name: "День рождения Софии",
    phone: "",
    date: "2026-12-23",
    time: "14:00",
    address: "",
    description: "Оформление шарами",
    price: 18000,
    deposit: 5000,
    status: "Подтверждён",
    notes: ""
  },
  {
    id: "2",
    name: "Оформление свадьбы",
    phone: "",
    date: "2026-12-26",
    time: "16:00",
    address: "",
    description: "Свадебное оформление",
    price: 45000,
    deposit: 15000,
    status: "В работе",
    notes: ""
  },
  {
    id: "3",
    name: "Шары на выписку",
    phone: "",
    date: "2026-12-28",
    time: "11:00",
    address: "",
    description: "Композиция из шаров",
    price: 9500,
    deposit: 0,
    status: "Новый",
    notes: ""
  }
];

const money = (value: number) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0
  }).format(value);

const emptyOrder: Order = {
  id: "",
  name: "",
  phone: "",
  date: "",
  time: "",
  address: "",
  description: "",
  price: 0,
  deposit: 0,
  status: "Новый",
  notes: ""
};

function App() {
  const [active, setActive] = useState("home");
  const [calendarMonth, setCalendarMonth] = useState(
  new Date(new Date().getFullYear(), new Date().getMonth(), 1)
);

const [selectedDate, setSelectedDate] = useState(
  new Date().toLocaleDateString("en-CA")
);
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem("together-orders");
      return saved ? JSON.parse(saved) : initialOrders;
    } catch {
      return initialOrders;
    }
  });

  const [tasks, setTasks] = useState<string[]>([
    "Купить розовые шары",
    "Позвонить поставщику",
    "Подготовить композицию"
  ]);

  const [newTask, setNewTask] = useState("");
  const [editing, setEditing] = useState<Order | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [orderFilter, setOrderFilter] = useState("all");

  useEffect(() => {
    localStorage.setItem("together-orders", JSON.stringify(orders));
  }, [orders]);

  const saveOrder = () => {
    if (!editing || !editing.name.trim()) return;

    if (editing.price < 0 || editing.deposit < 0 ||
        editing.deposit > editing.price) {
      alert("Проверь стоимость и предоплату.");
      return;
    }

    if (editing.id) {
      setOrders(orders.map(o =>
        o.id === editing.id ? editing : o
      ));
    } else {
      setOrders([...orders, {
        ...editing,
        id: Date.now().toString()
      }]);
    }

    setShowForm(false);
    setEditing(null);
  };

  const deleteOrder = (id: string) => {
    if (confirm("Удалить этот заказ?")) {
      setOrders(orders.filter(o => o.id !== id));
    }
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks([...tasks, newTask.trim()]);
    setNewTask("");
  };

  const title = sections.find(s => s.id === active)?.name;

  const total = orders.reduce((sum, o) => sum + o.price, 0);
  const paid = orders.reduce((sum, o) => sum + o.deposit, 0);
  const remaining = total - paid;
  const year = calendarMonth.getFullYear();
const month = calendarMonth.getMonth();

const firstDayOffset = (
  new Date(year, month, 1).getDay() + 6
) % 7;

const daysInMonth = new Date(year, month + 1, 0).getDate();

const calendarDays = Array.from(
  { length: firstDayOffset + daysInMonth },
  (_, i) => {
    if (i < firstDayOffset) return "";

    const day = i - firstDayOffset + 1;
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }
);

const selectedOrders = orders.filter(
  order => order.date === selectedDate &&
  order.status !== "Отменён"
);
  const pendingOrders = orders.filter(
  o => o.status === "Новый"
);

const unpaidOrders = orders.filter(
  o => o.status !== "Отменён" && o.status !== "Выполнен"
);

const unpaidTotal = unpaidOrders.reduce(
  (sum, o) => sum + (o.price - o.deposit), 0
);

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <div className="brand">Together <span>AI</span></div>
          <div className="subtitle">Твой помощник на каждый день</div>
        </div>
        <button className="icon-button" aria-label="Уведомления">
          <Bell size={21} />
        </button>
      </header>

      <main className="content">
        <div className="welcome">
          <div>
            <p className="eyebrow">ТВОЙ ПЛАН</p>
            <h1>{active === "home" ? "Добрый день!" : title}</h1>
            <p className="muted">Все важные дела в одном месте.</p>
          </div>
          <div className="avatar">AI</div>
        </div>

        {active === "home" && (
          <>
            <div className="stats">
              <div className="stat">
                <strong>{orders.length}</strong>
                <span>Заказы</span>
              </div>
              <div className="stat">
                <strong>{tasks.length}</strong>
                <span>Задачи</span>
              </div>
              <div className="stat">
                <strong>{orders.filter(o => o.status === "В работе").length}</strong>
                <span>В работе</span>
              </div>
            </div>

            <h2>Финансы по заказам</h2>
            <div className="stat">
              <span>Общая стоимость</span>
              <strong>{money(total)}</strong>
              <span>Получено предоплаты: {money(paid)}</span>
              <span>Осталось получить: {money(remaining)}</span>
            </div>
            <h2>Контроль заказов</h2>

<div className="stats">
  <button
    onClick={() => {
  setOrderFilter("pending");
  setActive("orders");
  setEditing(null);
  setShowForm(false);
}}
  >
    <strong>{pendingOrders.length}</strong>
    <span>Ожидают подтверждения</span>
  </button>

  <button
   onClick={() => {
  setOrderFilter("unpaid");
  setActive("orders");
  setEditing(null);
  setShowForm(false);
}}
  >
    <strong>{money(unpaidTotal)}</strong>
    <span>Ожидают оплаты</span>
  </button>
</div>

            <h2>Сегодня</h2>

{orders.filter(order => {
  const today = new Date().toLocaleDateString("en-CA");
  return order.date === today && order.status !== "Отменён";
}).length === 0 ? (
  <div className="stat">
    <strong>На сегодня заказов нет</strong>
    <span>Можно спокойно заниматься подготовкой будущих мероприятий.</span>
  </div>
) : (
  orders
    .filter(order => {
      const today = new Date().toLocaleDateString("en-CA");
      return order.date === today && order.status !== "Отменён";
    })
    .map(order => (
      <OrderCard
        key={order.id}
        order={order}
        onEdit={() => {
          setEditing({...order});
          setShowForm(true);
          setActive("orders");
        }}
      />
    ))
)}

<h2>Ближайшие заказы</h2>

{orders
  .filter(order => {
    const today = new Date().toLocaleDateString("en-CA");
    return order.date >= today && order.status !== "Отменён";
  })
  .slice()
  .sort((a, b) => a.date.localeCompare(b.date))
  .slice(0, 3)
  .map(order => (
    <OrderCard
      key={order.id}
      order={order}
      onEdit={() => {
        setEditing({...order});
        setShowForm(true);
        setActive("orders");
      }}
    />
  ))}

            <h2>Мои задачи</h2>
            {tasks.map((task, i) => (
              <div className="task-row" key={i}>
                <CheckCircle2 size={19} />
                <span>{task}</span>
              </div>
            ))}
          </>
        )}

        {active === "orders" && (
          <>
            {showForm && editing ? (
              <div className="order-form">
                <button className="icon-button" onClick={() => {
                  setShowForm(false);
                  setEditing(null);
                }}>
                  <ArrowLeft size={20} />
                </button>

                <h2>{editing.id ? "Редактировать заказ" : "Новый заказ"}</h2>

                <label>Имя клиента или название заказа *</label>
                <input
                  value={editing.name}
                  onChange={e => setEditing({...editing, name: e.target.value})}
                  placeholder="Например, день рождения Анны"
                />

                <label>Телефон клиента</label>
                <input
                  value={editing.phone}
                  onChange={e => setEditing({...editing, phone: e.target.value})}
                  placeholder="+7..."
                  type="tel"
                />

                <label>Дата мероприятия</label>
                <input
                  type="date"
                  value={editing.date}
                  onChange={e => setEditing({...editing, date: e.target.value})}
                />

                <label>Время мероприятия</label>
                <input
                  type="time"
                  value={editing.time}
                  onChange={e => setEditing({...editing, time: e.target.value})}
                />

                <label>Адрес</label>
                <input
                  value={editing.address}
                  onChange={e => setEditing({...editing, address: e.target.value})}
                  placeholder="Адрес проведения"
                />

                <label>Описание оформления</label>
                <textarea
                  value={editing.description}
                  onChange={e => setEditing({...editing, description: e.target.value})}
                  placeholder="Цвета, виды и количество шаров..."
                  rows={3}
                />

                <label>Стоимость заказа (₽)</label>
                <input
                  type="number"
                  min="0"
                  value={editing.price || ""}
                  onChange={e => setEditing({...editing, price: Number(e.target.value)})}
                  placeholder="0"
                />

                <label>Предоплата (₽)</label>
                <input
                  type="number"
                  min="0"
                  value={editing.deposit || ""}
                  onChange={e => setEditing({...editing, deposit: Number(e.target.value)})}
                  placeholder="0"
                />

                <div className="stat">
                  <span>Остаток к оплате</span>
                  <strong>{money(editing.price - editing.deposit)}</strong>
                </div>

                <label>Статус заказа</label>
                <select
                  value={editing.status}
                  onChange={e => setEditing({...editing, status: e.target.value})}
                >
                  <option>Новый</option>
                  <option>Подтверждён</option>
                  <option>В работе</option>
                  <option>Выполнен</option>
                  <option>Отменён</option>
                </select>

                <label>Заметки</label>
                <textarea
                  value={editing.notes}
                  onChange={e => setEditing({...editing, notes: e.target.value})}
                  placeholder="Дополнительная информация..."
                  rows={3}
                />

                <button className="primary-button" onClick={saveOrder}>
                  <Save size={18} /> Сохранить заказ
                </button>
              </div>
            ) : (
              <>
                <p className="muted">Управление заказами на оформление шарами.</p>
                {orderFilter !== "all" && (
  <button
    className="primary-button"
    onClick={() => setOrderFilter("all")}
  >
    Показать все заказы
  </button>
)}

                <button className="primary-button" onClick={() => {
                  setEditing({...emptyOrder});
                  setShowForm(true);
                }}>
                  <Plus size={19} /> Добавить заказ
                </button>

                <div className="stat">
                  <span>Всего заказов: {orders.length}</span>
                  <strong>{money(total)}</strong>
                  <span>Предоплаты: {money(paid)}</span>
                  <span>Остаток: {money(remaining)}</span>
                </div>

                {orders
  .filter(order => {
    if (orderFilter === "pending") return order.status === "Новый";
    if (orderFilter === "unpaid") {
      return order.status !== "Отменён" &&
        order.status !== "Выполнен" &&
        order.price > order.deposit;
    }
    return true;
  })
  .map(order => (
                  <div key={order.id}>
                    <OrderCard
                      order={order}
                      onEdit={() => {
                        setEditing({...order});
                        setShowForm(true);
                      }}
                    />
                    <div className="order-actions">
                      <button onClick={() => {
                        setEditing({...order});
                        setShowForm(true);
                      }}>
                        <Pencil size={15} /> Изменить
                      </button>
                      <button onClick={() => deleteOrder(order.id)}>
                        <Trash2 size={15} /> Удалить
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </>
        )}

        {active === "personal" && (
          <>
            <p className="muted">Твои личные планы и напоминания.</p>
            <TaskEditor tasks={tasks} setTasks={setTasks} />
          </>
        )}

        {active === "tasks" && (
          <>
            <p className="muted">Совместные семейные задачи.</p>
            <TaskEditor tasks={tasks} setTasks={setTasks} />
          </>
        )}

        {active === "calendar" && (
  <div className="calendar-view">
    <div className="calendar-header">
      <button
        className="icon-button"
        onClick={() => setCalendarMonth(
          new Date(year, month - 1, 1)
        )}
      >
        ‹
      </button>

      <div className="calendar-title">
  <h2>{monthNames[month]} {year}</h2>
  <button
    className="today-button"
    onClick={() => {
      const now = new Date();
      setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
      setSelectedDate(now.toLocaleDateString("en-CA"));
    }}
  >
    Сегодня
  </button>
</div>

      <button
        className="icon-button"
        onClick={() => setCalendarMonth(
          new Date(year, month + 1, 1)
        )}
      >
        ›
      </button>
    </div>

    <div className="calendar-grid">
      {weekDays.map(day => (
        <div className="calendar-weekday" key={day}>
          {day}
        </div>
      ))}

      {calendarDays.map((date, index) => {
        const dayOrders = orders.filter(
          order => order.date === date &&
          order.status !== "Отменён"
        );

        return (
          <button
            key={index}
            className={`calendar-day ${
              date === selectedDate ? "selected" : ""
            }`}
            disabled={!date}
            onClick={() => setSelectedDate(date)}
          >
            {date ? Number(date.slice(-2)) : ""}
            {dayOrders.length > 0 && (
  <div className="calendar-dots">
    {dayOrders.slice(0, 3).map(order => (
      <span
        key={order.id}
        className={`calendar-dot ${
          order.status === "Новый"
            ? "dot-new"
            : order.status === "Подтверждён"
            ? "dot-confirmed"
            : order.status === "В работе"
            ? "dot-progress"
            : "dot-done"
        }`}
      />
    ))}
  </div>
)}
          </button>
        );
      })}
    </div>
<div className="calendar-legend">
  <div><span className="legend-dot dot-new" /> Новый</div>
  <div><span className="legend-dot dot-confirmed" /> Подтверждён</div>
  <div><span className="legend-dot dot-progress" /> В работе</div>
  <div><span className="legend-dot dot-done" /> Выполнен</div>
</div>
    <h2>Заказы на выбранную дату</h2>

    <p className="muted">{selectedDate}</p>

    {selectedOrders.length === 0 ? (
      <div className="stat">
        <span>На эту дату заказов нет.</span>
      </div>
    ) : (
      selectedOrders.map(order => (
        <OrderCard
          key={order.id}
          order={order}
          onEdit={() => {
            setEditing({...order});
            setShowForm(true);
            setActive("orders");
          }}
        />
      ))
    )}
  </div>
)}

        {active === "whatsapp" && (
          <div className="placeholder">
            <MessageCircle size={42} />
            <h2>Импорт WhatsApp</h2>
            <p>Здесь появится загрузка экспортированных переписок и вставка сообщений.</p>
          </div>
        )}

        {active === "ai" && (
          <div className="placeholder">
            <Bot size={42} />
            <h2>AI-помощник</h2>
            <p>Здесь появится чат, голосовой ввод и умное управление делами.</p>
            <button className="voice-button"><Mic size={20} /> Голосовой ввод</button>
          </div>
        )}
      </main>

      <nav className="bottom-nav">
        {sections.map(({ id, name, icon: Icon }) => (
          <button
            key={id}
            className={active === id ? "nav-item active" : "nav-item"}
            onClick={() => setActive(id)}
          >
            <Icon size={20} />
            <span>{name}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function OrderCard({ order, onEdit }: {
  order: Order;
  onEdit: () => void;
}) {
  return (
    <div className="order-card" onClick={onEdit}>
      <div className="order-icon"><Package /></div>
      <div className="order-info">
        <strong>{order.name}</strong>
        <span>{order.date || "Дата не указана"} · {order.time || "Время не указано"}</span>
        <small className="order-status">
  <span
    className={`status-indicator ${
      order.status === "Новый"
        ? "dot-new"
        : order.status === "Подтверждён"
        ? "dot-confirmed"
        : order.status === "В работе"
        ? "dot-progress"
        : order.status === "Выполнен"
        ? "dot-done"
        : "dot-cancelled"
    }`}
  />
  {order.status}
</small>
        <small>Предоплата: {money(order.deposit)}</small>
        <small>Остаток: {money(order.price - order.deposit)}</small>
      </div>
      <b>{money(order.price)}</b>
    </div>
  );
}

function TaskEditor({ tasks, setTasks }: {
  tasks: string[];
  setTasks: (tasks: string[]) => void;
}) {
  const [value, setValue] = useState("");

  return (
    <div>
      <div className="add-task">
        <input
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder="Добавить новое дело..."
        />
        <button onClick={() => {
          if (value.trim()) {
            setTasks([...tasks, value.trim()]);
            setValue("");
          }
        }}>
          <Plus size={20} />
        </button>
      </div>

      {tasks.map((task, i) => (
        <div className="task-row" key={i}>
          <CheckCircle2 size={19} />
          <span>{task}</span>
          <button className="delete" onClick={() =>
            setTasks(tasks.filter((_, n) => n !== i))
          }>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

export default App;
