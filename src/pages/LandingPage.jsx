import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import Logo from '../components/Logo.jsx'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'

export default function LandingPage() {
  useDocumentTitle()
  const { signInWithGoogle } = useAuth()
  return (
    <div className="landing-page">
      {/* Header */}
      <header>
        <div className="w">
          <div className="logo">
            <Logo height={36} />
          </div>
          <nav className="links">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#pricing">Pricing</a>
            <a href="#security">Security</a>
          </nav>
          <div className="acts">
            <Link className="btn" to="/login">
              Log in
            </Link>
            <Link className="btn p" to="/signup">
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="w">
        <div className="hero">
          <div>
            <span className="tag">✦ Personal finance, simplified</span>
            <h1>
              Your money. <em>One clear picture.</em>
            </h1>
            <p className="lead">
              Track spending, understand your wealth, and build a better financial future — all in
              one calm, intelligent place.
            </p>
            <div className="cta">
              <Link className="btn p lg" to="/signup">
                Create free account
              </Link>
              <button type="button" className="btn lg" onClick={signInWithGoogle}>
                Continue with Google
              </button>
            </div>
            <div className="note">Free to start · No card needed · Bank-grade security</div>
          </div>
          <div className="mock">
            <div className="mr">
              <div className="mc">
                <div className="l">Net Worth</div>
                <div className="n">₹84,620</div>
                <span className="up">↑ +8.4%</span>
              </div>
              <div className="mc">
                <div className="l">Income</div>
                <div className="n">₹8,450</div>
                <span className="up">↑ +6.2%</span>
              </div>
              <div className="mc">
                <div className="l">Expenses</div>
                <div className="n">₹5,210</div>
                <span className="dn">↓ −3.8%</span>
              </div>
            </div>
            <div className="mc">
              <div className="l" style={{ display: 'flex', justifyContent: 'space-between' }}>
                Net worth <span>1Y</span>
              </div>
              <svg width="100%" height="170" viewBox="0 0 520 170">
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="var(--color-primary)" stopOpacity=".3" />
                    <stop offset="1" stopColor="var(--color-primary)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <g stroke="var(--color-border)">
                  <path d="M0 30H520M0 80H520M0 130H520" />
                </g>
                <path
                  d="M0 140C70 135 120 120 190 108S300 84 360 66 460 30 520 16V170H0Z"
                  fill="url(#g)"
                />
                <path
                  d="M0 140C70 135 120 120 190 108S300 84 360 66 460 30 520 16"
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="3"
                />
                <path
                  d="M0 100C120 90 260 62 520 8"
                  fill="none"
                  stroke="var(--color-success)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <circle
                  cx="360"
                  cy="66"
                  r="6"
                  fill="var(--color-primary-foreground)"
                  stroke="var(--color-primary)"
                  strokeWidth="3"
                />
              </svg>
            </div>
          </div>
        </div>
        <div className="trust">
          Trusted by thousands tracking their wealth across India
          <div className="trust-slider">
            <div className="trust-track">
              <div className="trust-logo">
                <span className="logo-hdfc">HDFC</span>
              </div>
              <div className="trust-logo">
                <span className="logo-icici">ICICI</span>
              </div>
              <div className="trust-logo">
                <span className="logo-sbi">SBI</span>
              </div>
              <div className="trust-logo">
                <span className="logo-axis">Axis</span>
              </div>
              <div className="trust-logo">
                <span className="logo-zerodha">Zerodha</span>
              </div>
              <div className="trust-logo">
                <span className="logo-hdfc">HDFC</span>
              </div>
              <div className="trust-logo">
                <span className="logo-icici">ICICI</span>
              </div>
              <div className="trust-logo">
                <span className="logo-sbi">SBI</span>
              </div>
              <div className="trust-logo">
                <span className="logo-axis">Axis</span>
              </div>
              <div className="trust-logo">
                <span className="logo-zerodha">Zerodha</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section id="features">
        <div className="w">
          <div className="hd">
            <h2>Everything you own. Everything you owe.</h2>
            <p>
              One place to understand where your money is, where it's going, and where you're
              heading.
            </p>
          </div>
          <div className="grid">
            <div className="f">
              <i>📈</i>
              <h3>Net worth tracking</h3>
              <p>Assets and liabilities in one live picture of your wealth.</p>
            </div>
            <div className="f">
              <i>🧾</i>
              <h3>Smart transactions</h3>
              <p>Auto-categorized spending, searchable in seconds with ⌘K.</p>
            </div>
            <div className="f">
              <i>🎯</i>
              <h3>Budgets that adapt</h3>
              <p>See progress by category and catch overspending early.</p>
            </div>
            <div className="f">
              <i>🏁</i>
              <h3>Goals</h3>
              <p>Emergency fund, laptop, vacation — track every milestone.</p>
            </div>
            <div className="f">
              <i>💹</i>
              <h3>Investments</h3>
              <p>Stocks, mutual funds, SIPs and gold with clear returns.</p>
            </div>
            <div className="f">
              <i>✦</i>
              <h3>Useful insights</h3>
              <p>Plain-language, actionable observations — no gimmicks.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Showcase Section */}
      <section id="showcase">
        <div className="w">
          <div className="stats">
            <div>
              <b>₹2.4Cr</b>
              <span>wealth tracked daily</span>
            </div>
            <div>
              <b>50K+</b>
              <span>active users</span>
            </div>
            <div>
              <b>1.2M</b>
              <span>transactions organized</span>
            </div>
            <div>
              <b>4.8★</b>
              <span>average rating</span>
            </div>
          </div>

          <div className="sh">
            <div>
              <span className="tag">Net worth</span>
              <h3>Watch your wealth grow, month after month.</h3>
              <p>
                Assets and liabilities combine into one live number, with a clear history behind it.
              </p>
              <ul>
                <li>Cash, investments, property and more</li>
                <li>Loans and cards tracked alongside</li>
                <li>1M to All-time views</li>
              </ul>
            </div>
            <div className="vis">
              <div className="l">Net worth</div>
              <div className="n" style={{ fontSize: '32px' }}>
                ₹84,620 <span className="up">↑ +8.4%</span>
              </div>
              <svg width="100%" height="190" viewBox="0 0 480 190">
                <defs>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="var(--color-primary)" stopOpacity=".3" />
                    <stop offset="1" stopColor="var(--color-primary)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <g stroke="var(--color-border)">
                  <path d="M0 40H480M0 90H480M0 140H480" />
                </g>
                <path
                  d="M0 160C60 155 110 140 170 128S270 100 330 80 430 40 480 22V190H0Z"
                  fill="url(#g2)"
                />
                <path
                  d="M0 160C60 155 110 140 170 128S270 100 330 80 430 40 480 22"
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="3"
                />
                <path
                  d="M0 120C150 105 300 70 480 14"
                  fill="none"
                  stroke="var(--color-success)"
                  strokeDasharray="4 4"
                />
                <path
                  d="M0 178C160 174 320 166 480 158"
                  fill="none"
                  stroke="var(--color-danger)"
                  strokeDasharray="4 4"
                />
              </svg>
            </div>
          </div>

          <div className="sh rev">
            <div>
              <span className="tag">Spending</span>
              <h3>Finally see where your money goes.</h3>
              <p>
                Every rupee is categorized automatically, so surprises show up before month-end.
              </p>
              <ul>
                <li>Category breakdown with change vs last month</li>
                <li>Budgets with clear progress</li>
                <li>Recurring bills and subscriptions in one list</li>
              </ul>
            </div>
            <div className="vis">
              <div style={{ display: 'flex', gap: '22px', alignItems: 'center' }}>
                <svg width="150" height="150" viewBox="0 0 42 42" style={{ flex: 'none' }}>
                  <g fill="none" strokeWidth="5" transform="rotate(-90 21 21)">
                    <circle
                      cx="21"
                      cy="21"
                      r="15.9"
                      stroke="var(--color-primary)"
                      strokeDasharray="28 72"
                    />
                    <circle
                      cx="21"
                      cy="21"
                      r="15.9"
                      stroke="var(--color-secondary)"
                      strokeDasharray="20 80"
                      strokeDashoffset="-28"
                    />
                    <circle
                      cx="21"
                      cy="21"
                      r="15.9"
                      stroke="var(--color-warning)"
                      strokeDasharray="14 86"
                      strokeDashoffset="-48"
                    />
                    <circle
                      cx="21"
                      cy="21"
                      r="15.9"
                      stroke="var(--color-danger)"
                      strokeDasharray="12 88"
                      strokeDashoffset="-62"
                    />
                    <circle
                      cx="21"
                      cy="21"
                      r="15.9"
                      stroke="var(--color-text-muted)"
                      strokeDasharray="26 74"
                      strokeDashoffset="-74"
                    />
                  </g>
                  <text
                    x="21"
                    y="20"
                    textAnchor="middle"
                    fontSize="3"
                    fill="var(--color-text-muted)"
                  >
                    Spent
                  </text>
                  <text
                    x="21"
                    y="25"
                    textAnchor="middle"
                    fontSize="5"
                    fontWeight="700"
                    fill="var(--color-text)"
                  >
                    ₹52,100
                  </text>
                </svg>
                <div style={{ flex: 1 }}>
                  <div className="row2">
                    <span>Housing</span>
                    <b>₹14,600</b>
                  </div>
                  <div className="bar2">
                    <i style={{ width: '80%', background: 'var(--color-primary)' }}></i>
                  </div>
                  <div className="row2">
                    <span>Food</span>
                    <b>₹10,400</b>
                  </div>
                  <div className="bar2">
                    <i style={{ width: '62%', background: 'var(--color-secondary)' }}></i>
                  </div>
                  <div className="row2">
                    <span>Transport</span>
                    <b>₹7,300</b>
                  </div>
                  <div className="bar2" style={{ margin: '6px 0 0' }}>
                    <i style={{ width: '45%', background: 'var(--color-warning)' }}></i>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="sh">
            <div>
              <span className="tag">Goals & investments</span>
              <h3>Plan ahead. Invest with confidence.</h3>
              <p>Set goals, track SIPs and mutual funds, and see projected completion dates.</p>
              <ul>
                <li>Goal progress with monthly contributions</li>
                <li>Portfolio value and total returns</li>
                <li>Asset allocation at a glance</li>
              </ul>
            </div>
            <div className="vis">
              <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <svg width="120" height="120" viewBox="0 0 42 42" style={{ flex: 'none' }}>
                  <g fill="none" strokeWidth="4" transform="rotate(-90 21 21)">
                    <circle cx="21" cy="21" r="15.9" stroke="var(--color-border)" />
                    <circle
                      cx="21"
                      cy="21"
                      r="15.9"
                      stroke="var(--color-secondary)"
                      strokeLinecap="round"
                      strokeDasharray="72.5 27.5"
                    />
                  </g>
                  <text
                    x="21"
                    y="23"
                    textAnchor="middle"
                    fontSize="7"
                    fontWeight="700"
                    fill="var(--color-text)"
                  >
                    72%
                  </text>
                </svg>
                <div>
                  <div className="l">Emergency Fund</div>
                  <div className="n">₹1,45,000</div>
                  <div className="l">of ₹2,00,000 · Jun 2027</div>
                </div>
              </div>
              <svg width="100%" height="90" viewBox="0 0 480 90" style={{ marginTop: '18px' }}>
                <g fill="var(--color-primary)">
                  <rect x="10" y="60" width="34" height="30" rx="5" opacity=".5" />
                  <rect x="62" y="50" width="34" height="40" rx="5" opacity=".6" />
                  <rect x="114" y="52" width="34" height="38" rx="5" opacity=".6" />
                  <rect x="166" y="38" width="34" height="52" rx="5" opacity=".7" />
                  <rect x="218" y="30" width="34" height="60" rx="5" opacity=".8" />
                  <rect x="270" y="24" width="34" height="66" rx="5" opacity=".9" />
                  <rect x="322" y="14" width="34" height="76" rx="5" />
                </g>
                <text x="380" y="30" fontSize="13" fill="var(--color-success)" fontWeight="700">
                  ↑ +16.7%
                </text>
                <text x="380" y="48" fontSize="11" fill="var(--color-text-muted)">
                  portfolio return
                </text>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how">
        <div className="w">
          <div className="hd">
            <h2>Clarity in three steps</h2>
          </div>
          <div className="st">
            <div>
              <b>01</b>
              <h3>Add your accounts</h3>
              <p>Banks, cards, loans, investments and property.</p>
            </div>
            <div>
              <b>02</b>
              <h3>See the full picture</h3>
              <p>Net worth, cash flow and spending, instantly.</p>
            </div>
            <div>
              <b>03</b>
              <h3>Improve every month</h3>
              <p>Act on insights and watch your wealth grow.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing">
        <div className="w">
          <div className="hd">
            <h2>Simple pricing</h2>
            <p>Start free. Upgrade when you want more.</p>
          </div>
          <div className="grid price">
            <div className="pc">
              <b>Free</b>
              <div className="n">₹0</div>
              <div className="l">forever</div>
              <ul>
                <li>Up to 3 accounts</li>
                <li>Budgets & goals</li>
                <li>Basic insights</li>
              </ul>
              <Link className="btn" style={{ width: '100%', textAlign: 'center' }} to="/signup">
                Get started
              </Link>
            </div>
            <div className="pc hot">
              <b>Plus</b>
              <div className="n">₹199</div>
              <div className="l">per month</div>
              <ul>
                <li>Unlimited accounts</li>
                <li>Net worth & investments</li>
                <li>Reports & exports</li>
                <li>Advanced insights</li>
              </ul>
              <Link className="btn p" style={{ width: '100%', textAlign: 'center' }} to="/signup">
                Start free trial
              </Link>
            </div>
            <div className="pc">
              <b>Family</b>
              <div className="n">₹399</div>
              <div className="l">per month</div>
              <ul>
                <li>Everything in Plus</li>
                <li>Up to 5 members</li>
                <li>Shared goals</li>
              </ul>
              <Link className="btn" style={{ width: '100%', textAlign: 'center' }} to="/signup">
                Get started
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <div className="w">
        <div className="fin">
          <h2>Know where you stand. Starting today.</h2>
          <p>Join WealthFlow and see your whole financial life in one clear picture.</p>
          <Link className="btn p lg" to="/signup">
            Create free account
          </Link>
          <Link className="btn lg" to="/login">
            Log in
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="ft" id="security">
        <div className="w">
          <div className="fg">
            <div>
              <div className="logo">
                <Logo height={36} />
              </div>
              <p style={{ marginTop: '14px', maxWidth: '280px' }}>
                Your money. One clear picture. Track spending, understand your wealth, and build a
                better financial future.
              </p>
              <div className="nl">
                <div>Enter your email</div>
                <button type="button" className="btn p">
                  Subscribe
                </button>
              </div>
              <div className="soc">
                <i>X</i>
                <i>in</i>
                <i>IG</i>
                <i>YT</i>
              </div>
            </div>
            <div>
              <h4>Product</h4>
              <span>Overview</span>
              <span>Net worth</span>
              <span>Budgets</span>
              <span>Goals</span>
              <span>Investments</span>
            </div>
            <div>
              <h4>Resources</h4>
              <span>Blog</span>
              <span>Guides</span>
              <span>Help center</span>
              <span>Changelog</span>
              <span>Roadmap</span>
            </div>
            <div>
              <h4>Company</h4>
              <span>About</span>
              <span>Careers</span>
              <span>Press</span>
              <span>Contact</span>
              <span>Pricing</span>
            </div>
            <div>
              <h4>Legal</h4>
              <span>Privacy</span>
              <span>Terms</span>
              <span>Security</span>
              <span>Cookies</span>
              <span>Data & export</span>
            </div>
          </div>
          <div className="fb">
            <span>© 2026 WealthFlow. Made with care in India 🇮🇳</span>
            <span>🔒 256-bit encryption · Your data is never sold</span>
            <span>English · ₹ INR</span>
          </div>
          <p className="disc">
            WealthFlow provides financial tracking and insights for informational purposes only and
            does not offer investment, tax or legal advice. Investments are subject to market risk.
            Sample figures shown are illustrative.
          </p>
        </div>
      </footer>
    </div>
  )
}
