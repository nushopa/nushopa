import { useNavigate, Link } from "react-router-dom";
import { HiArrowRight } from "react-icons/hi2";
import IMG from "../../../assets/logo.png";
import "./Auths.css";

/* Decorative background: sparkles, clouds, green hill, groceries and a rolling cart.
   Purely visual, so it is hidden from screen readers and ignores clicks. */

const SPARKLES = [
  { top: "16%", left: "86%", size: 90, delay: "0s" },
  { top: "28%", left: "92%", size: 46, delay: "1.2s" },
  { top: "62%", left: "6%", size: 46, delay: "0.6s" },
  { top: "12%", left: "46%", size: 26, delay: "1.8s" },
];

const CLOUDS = [
  { top: "14%", width: 190, duration: "70s", delay: "-20s" },
  { top: "21%", width: 130, duration: "95s", delay: "-70s" },
  { top: "7%", width: 100, duration: "85s", delay: "-45s" },
];

const Sparkle = () => (
  <svg viewBox="0 0 40 40" width="100%" height="100%">
    <path d="M20 0L24 16L40 20L24 24L20 40L16 24L0 20L16 16Z" fill="#f4bc6a" />
  </svg>
);

const Cloud = () => (
  <svg viewBox="0 0 120 50" width="100%">
    <path
      d="M12 50a12 12 0 0 1 4-23 20 20 0 0 1 30-9 24 24 0 0 1 42 8 13 13 0 0 1 18 6 10 10 0 0 1 2 18z"
      fill="#e9f4ea"
    />
  </svg>
);

const Bag = () => (
  <svg viewBox="0 0 80 100" width="100%">
    <path d="M24 40Q4 10 22 8q14 4 10 32z" fill="#78c17a" />
    <path d="M44 40L60 2q14 2 8 16L54 42z" fill="#e8b066" />
    <circle cx="40" cy="34" r="14" fill="#d9483b" />
    <path d="M10 36h60l-5 64H15z" fill="#d9a066" />
    <path d="M10 36h60l-1 10H11z" fill="#c58a4f" />
  </svg>
);

const Apple = () => (
  <svg viewBox="0 0 60 60" width="100%">
    <path d="M30 18c14-10 28 2 26 18-2 14-12 26-20 22q-6-3-12 0C16 62 6 50 4 36 2 20 16 8 30 18z" fill="#d9483b" />
    <path d="M30 18q-1-10 5-16" fill="none" stroke="#f4bc6a" strokeWidth="4" strokeLinecap="round" />
    <path d="M33 10q10-12 20-6-8 12-20 6z" fill="#78c17a" />
  </svg>
);

const Carrot = () => (
  <svg viewBox="0 0 40 90" width="100%">
    <path d="M20 30Q2 16 8 4q12 6 12 26Q20 6 30 0q10 12-10 30z" fill="#78c17a" />
    <path d="M6 34q14-12 28 0L22 90h-4z" fill="#e8822c" />
    <path d="M10 46h10M22 60h8M15 72h7" stroke="#b9601a" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const Milk = () => (
  <svg viewBox="0 0 50 90" width="100%">
    <path d="M6 28L15 8h20l9 20v62H6z" fill="#ffffff" />
    <rect x="15" y="2" width="20" height="8" fill="#d97528" />
    <rect x="6" y="46" width="38" height="24" fill="#f4bc6a" />
    <path d="M25 50q9 10 0 16-9-6 0-16z" fill="#ffffff" />
  </svg>
);

const Basket = () => (
  <svg viewBox="0 0 100 80" width="100%">
    <path d="M24 36Q50-22 76 36" fill="none" stroke="#f4bc6a" strokeWidth="5" />
    <circle cx="32" cy="32" r="14" fill="#d9483b" />
    <circle cx="54" cy="28" r="16" fill="#78c17a" />
    <circle cx="72" cy="34" r="12" fill="#e8822c" />
    <path d="M6 34h88l-12 46H18z" fill="#d97528" />
    <path d="M28 44l4 28M50 44v28M72 44l-4 28" stroke="#f9d9a8" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

const Cart = () => (
  <svg viewBox="0 0 120 100" width="100%">
    <circle cx="48" cy="26" r="13" fill="#d9483b" />
    <circle cx="68" cy="22" r="15" fill="#78c17a" />
    <path d="M80 36L92 4q12 2 8 14L90 38z" fill="#e8822c" />
    <path d="M4 14h18l14 56h58" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M27 34h85L100 60H34z" fill="#f4bc6a" />
    {[44, 88].map((cx) => (
      <g key={cx} className="wheel">
        <circle cx={cx} cy="86" r="10" fill="#ffffff" />
        <path d={`M${cx - 8} 86h16M${cx} 78v16`} stroke="#173d1c" strokeWidth="2.5" />
      </g>
    ))}
  </svg>
);

const GROCERIES = [
  { left: "2%", width: 96, Item: Bag },
  { left: "11%", width: 62, Item: Apple },
  { left: "33%", width: 100, Item: Basket },
  { left: "43%", width: 52, Item: Carrot },
  { left: "75%", width: 56, Item: Milk },
  { left: "81%", width: 62, Item: Apple },
  { left: "89%", width: 100, Item: Bag },
];

const AuthScenery = () => (
  <div className="scenery" aria-hidden="true">
    {CLOUDS.map((c, i) => (
      <div
        key={i}
        className="cloud"
        style={{ top: c.top, width: c.width, animationDuration: c.duration, animationDelay: c.delay }}
      >
        <Cloud />
      </div>
    ))}

    {SPARKLES.map((s, i) => (
      <div
        key={i}
        className="sparkle"
        style={{ top: s.top, left: s.left, width: s.size, height: s.size, animationDelay: s.delay }}
      >
        <Sparkle />
      </div>
    ))}

    <svg className="hill" viewBox="0 0 1440 700" preserveAspectRatio="none">
      <path d="M0 40Q720-40 1440 40V700H0Z" fill="#2a5a27" />
    </svg>

    <div className="shelf" />
    {GROCERIES.map(({ left, width, Item }, i) => (
      <div key={i} className="grocery" style={{ left, width }}>
        <Item />
      </div>
    ))}
    <div className="cart">
      <Cart />
    </div>
  </div>
);

/* ── Auth layout ── */
const Auth = ({
  title,
  subtitle,
  children,
  buttonText,
  buttonPath,
  formSide = "left",
  heroImage, // optional: your transparent PNG of the man with the basket
}) => {
  const navigate = useNavigate();
  const formOnLeft = formSide === "left";
  const isCentered = formSide === "center";

  return (
    <div className="auth-root auth-bg">
      <AuthScenery />

      <div className="auth-content">
        {isCentered ? (
          /* ── CENTER layout (OTP / Forgot Password) ── */
          <div className="centered-auth-wrap">
            <div className="centered-auth-card">
              <div className="centered-logo-wrap">
                <Link to="/" aria-label="Go to home page">
                  <img src={IMG} alt="Nushopa" />
                </Link>
              </div>
              <div className="centered-form-fade">{children}</div>
            </div>
          </div>
        ) : (
          <>
            <div className={`auth-grid ${formOnLeft ? "form-left" : "form-right"}`}>
              {/* Form card */}
              <div className="auth-card-col w-full max-w-md mx-auto">
                <div className={`auth-card ${formOnLeft ? "card-slide-left" : "card-slide-right"}`}>
                  <div className="logo-wrap">
                    <Link to="/" aria-label="Go to home page">
                      <img src={IMG} alt="Nushopa" />
                    </Link>
                  </div>
                  <div className="form-fade">{children}</div>
                  {buttonText && (
                    <div className="mt-5 text-center lg:hidden">
                      <button className="mobile-nav-btn" onClick={() => navigate(buttonPath)}>
                        {buttonText}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Hero image, or text panel if no image is given */}
              <div
                className={`auth-panel-col ${heroImage ? "has-hero" : ""} ${
                  formOnLeft ? "panel-slide-right" : "panel-slide-left"
                }`}
              >
                {heroImage ? (
                  <img src={heroImage} alt="" className="hero-img" />
                ) : (
                  <>
                    <h1 className="panel-title">{title}</h1>
                    <p className="panel-subtitle">{subtitle}</p>
                    {buttonText && (
                      <button className="panel-btn" onClick={() => navigate(buttonPath)}>
                        {buttonText}
                        <HiArrowRight size={14} />
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Auth;