import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  User,
  LogOut,
  Phone,
  Mail,
  LayoutDashboard,
  BookOpen,
  MessageCircle,
  Loader2,
  Accessibility,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuthStore } from "@/stores/authStore";
import { useToast } from "@/components/ui/use-toast";
import { newsletterApi } from "@/api/newsletter";
import { errorMessage } from "@/lib/utils";

const MainLayout = ({ children }: { children: React.ReactNode }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || isSubscribing) return;
    setIsSubscribing(true);
    try {
      const { message } = await newsletterApi.subscribe(email);
      toast({ title: message });
      setEmail("");
    } catch (err) {
      toast({ title: "Failed to subscribe", description: errorMessage(err), variant: "destructive" });
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, linkTo: string) => {
    if (linkTo === '/' && window.location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (linkTo.startsWith('/#') && window.location.pathname === '/') {
      e.preventDefault();
      const id = linkTo.replace('/#', '');
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        window.history.pushState(null, '', linkTo);
      } else {
        window.location.href = linkTo;
      }
    }
  };

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/courses", label: "Courses" },
    { to: "/team#faculties", label: "Our Faculty" },
    { to: "/books/money-on-the-table", label: "Books" },
    { to: "/gallery", label: "Gallery" },
    { to: "/team", label: "Our Team" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Launch banner */}
      <div className="bg-primary text-primary-foreground text-[13px] font-semibold">
        <div className="container mx-auto px-4 py-2.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-center">
          <span>We're live! Lesson 1 of The Eventpreneur is FREE</span>
          <span className="hidden sm:inline opacity-50" aria-hidden="true">·</span>
          <span className="hidden sm:inline">Intake 1 starts 19 January</span>
          <span className="hidden md:inline opacity-50" aria-hidden="true">·</span>
          <span className="hidden md:inline">Early-bird ends 12 January</span>
          <Link
            to="/free-class"
            className="rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#141414] transition-transform hover:-translate-y-0.5"
          >
            Take the free class →
          </Link>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="container mx-auto px-4 flex h-20 items-center justify-between gap-4">
          <Link to="/" className="flex shrink-0 items-center gap-2 md:gap-3 font-bold focus:outline-none">
            <img src="/school-logo.jpeg" alt="" className="h-10 w-10 rounded-full object-cover md:h-11 md:w-11" />
            <span className="font-bold text-foreground tracking-tight whitespace-nowrap text-lg xl:text-xl hidden sm:block">School of Events Africa</span>
          </Link>

          <nav className="hidden md:flex flex-1 justify-center items-center gap-3 lg:gap-6 overflow-hidden">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={(e) => handleNavClick(e, link.to)}
                className="text-[13px] lg:text-sm font-medium text-foreground/70 hover:text-foreground transition-colors relative group py-2 whitespace-nowrap focus:outline-none outline-none"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300"></span>
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex shrink-0 items-center gap-2 lg:gap-4">
            <ThemeToggle className="text-foreground/70 hover:text-foreground hover:bg-foreground/5 rounded-full" />
            {isAuthenticated ? (
              <>
                <Link to={user?.role === "admin" || user?.role === "super-admin" ? "/dashboard" : "/my-learning"}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-full shadow-sm hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(244,180,0,0.35)] transition-all whitespace-nowrap focus:outline-none"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
                <Link to="/profile">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-foreground/70 hover:text-foreground hover:bg-foreground/5 rounded-full whitespace-nowrap focus:outline-none"
                  >
                    <User className="h-4 w-4" />
                    {user?.name?.split(' ')[0]}
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="gap-1.5 bg-transparent border-foreground/20 text-foreground/70 hover:text-foreground hover:border-foreground/50 hover:bg-foreground/5 rounded-full whitespace-nowrap focus:outline-none hidden lg:flex"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-full border border-foreground/20 text-foreground hover:bg-foreground/5 font-semibold"
                  >
                    Log In
                  </Button>
                </Link>
                <Link to="/join">
                  <Button
                    size="sm"
                    className="rounded-full font-bold whitespace-nowrap"
                  >
                    Join Intake 1
                  </Button>
                </Link>
                {/* <Link to="/appointment">
                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-black font-bold border-0 shadow-lg hover:shadow-xl transition-all"
                  >
                    Start free trial
                  </Button>
                </Link> */}
              </>
            )}
            
          </div>

          <div className="flex items-center gap-1 md:hidden">
            <ThemeToggle className="text-foreground/70 hover:text-foreground hover:bg-foreground/5 rounded-lg" />
            <button
              className="p-2 text-foreground/70 hover:text-foreground hover:bg-foreground/5 rounded-lg"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-background p-4 space-y-3 shadow-lg">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="block py-3 text-sm font-semibold text-foreground/80 hover:text-foreground transition-colors border-b border-border last:border-b-0"
                onClick={(e) => {
                  setMobileOpen(false);
                  handleNavClick(e, link.to);
                }}
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/join"
              onClick={() => setMobileOpen(false)}
              className="block rounded-full bg-primary px-5 py-2.5 text-center text-sm font-bold text-primary-foreground"
            >
              Join Intake 1
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="block rounded-full border border-foreground/20 px-5 py-2.5 text-center text-sm font-bold text-foreground"
            >
              Book a Clarity Call
            </Link>
            <div className="pt-4 border-t border-border space-y-3">
              {isAuthenticated ? (
                <>
                  <Link to="/profile" onClick={() => setMobileOpen(false)}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start gap-2 text-foreground/80 hover:text-foreground hover:bg-foreground/5 rounded-full"
                    >
                      <User className="h-4 w-4" /> Profile
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2 bg-transparent border-foreground/20 text-foreground/80 hover:text-foreground hover:border-foreground/50 hover:bg-foreground/5 rounded-full"
                    onClick={() => {
                      handleLogout();
                      setMobileOpen(false);
                    }}
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full border border-foreground/20 text-foreground hover:bg-foreground/5 font-semibold rounded-full"
                    >
                      Log In
                    </Button>
                  </Link>
                  {/* <Link to="/appointment" onClick={() => setMobileOpen(false)}>
                    <Button
                      size="sm"
                      className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-black font-bold border-0"
                    >
                      Appointment
                    </Button>
                  </Link> */}
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-white/10 bg-[#0B0B0C] text-white py-12 md:py-16">
        <div className="container mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8 md:gap-10">
          <div className="space-y-4 sm:col-span-2 md:col-span-1">
            <div className="flex items-center gap-3 font-bold text-xl">
              <img src="/school-logo.jpeg" alt="" className="h-10 w-10 rounded-full object-cover" />
              <span className="font-bold text-white tracking-tight">School of Events Africa</span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed max-w-[260px]">
              Africa's business school for the event industry. Practical
              education from professionals building real businesses.
            </p>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-[13px] text-yellow-400 uppercase tracking-wider">
              Explore
            </h4>
            <ul className="space-y-3 text-sm text-gray-300">
              <li>
                <Link to="/courses" className="hover:text-yellow-400 transition-colors">
                  Courses
                </Link>
              </li>
              <li>
                <Link to="/team#faculties" className="hover:text-yellow-400 transition-colors">
                  Our Faculty
                </Link>
              </li>
              <li>
                <Link to="/books/money-on-the-table" onClick={(e) => handleNavClick(e, "/books/money-on-the-table")} className="hover:text-yellow-400 transition-colors">
                  Books
                </Link>
              </li>
              <li>
                <Link to="/#insights" onClick={(e) => handleNavClick(e, "/#insights")} className="hover:text-yellow-400 transition-colors">
                  Articles
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-[13px] text-yellow-400 uppercase tracking-wider">
              Institution
            </h4>
            <ul className="space-y-3 text-sm text-gray-300">
              <li>
                <Link to="/about" className="hover:text-yellow-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/team" className="hover:text-yellow-400 transition-colors">
                  Our Team
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-yellow-400 transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/#testimonials" onClick={(e) => handleNavClick(e, "/#testimonials")} className="hover:text-yellow-400 transition-colors">
                  Success Stories
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-yellow-400 transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-yellow-400 transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/partners" className="hover:text-yellow-400 transition-colors">
                  Partner with us
                </Link>
              </li>
              <li>
                <Link to="/webinar" className="hover:text-yellow-400 transition-colors">
                  Free webinar
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-[13px] text-yellow-400 uppercase tracking-wider">
              Social
            </h4>
            <ul className="space-y-3 text-sm text-gray-300">
              <li>
                <a href="https://www.instagram.com/schoolofevents?igsh=MWZ5OG91YXM0MGp2eg==" target="_blank" rel="noopener noreferrer" className="hover:text-yellow-400 transition-colors">Instagram</a>
              </li>
              <li>
                <a href="https://www.facebook.com/share/1JkdekuZJ2/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" className="hover:text-yellow-400 transition-colors">Facebook</a>
              </li>
              <li>
                <a href="https://youtube.com/@adesuwao?si=wzGPbsJkAmfpVw_G" target="_blank" rel="noopener noreferrer" className="hover:text-yellow-400 transition-colors">YouTube</a>
              </li>
              <li>
                <a href="https://www.tiktok.com/@schoolofevents?_r=1&_t=ZS-999TXWChFuX" target="_blank" rel="noopener noreferrer" className="hover:text-yellow-400 transition-colors">TikTok</a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-[13px] text-yellow-400 uppercase tracking-wider">
              Newsletter
            </h4>
            <p className="text-[13px] text-gray-400 mb-3">
              Insights, direct to your inbox.
            </p>
            {/* Newsletter form */}
            <form
              onSubmit={handleSubscribe}
              className="flex w-full rounded-full border border-white/10 overflow-hidden"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="flex-1 min-w-0 bg-transparent px-4 py-2.5 text-[13px] text-white outline-none placeholder:text-gray-500"
              />
              <button
                type="submit"
                disabled={isSubscribing}
                className="bg-primary pl-4 pr-6 text-[13px] font-bold text-primary-foreground shrink-0 flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isSubscribing ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="container mx-auto px-4 mt-12 pt-8 border-t border-yellow-400/20 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-400">
              © {new Date().getFullYear()} School of Events Africa. All rights reserved.
            </p>
            <p className="text-sm text-gray-400 text-center md:text-right">
              <Mail className="inline h-3.5 w-3.5 mr-1.5 -mt-0.5 text-yellow-400" />
              schoolofeventsafrica@gmail.com
              <span className="block sm:inline mt-2 sm:mt-0">
                <Phone className="inline h-3.5 w-3.5 sm:ml-4 mr-1.5 -mt-0.5 text-yellow-400" />
                +234 704 375 7985 · +234 806 319 1533
              </span>
            </p>
          </div>
          
        </div>
      </footer>
      {/* Floating Support Button */}
      <a
        href="mailto:schoolofeventsafrica@gmail.com"
        className="group fixed bottom-4 right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-yellow-400 text-black shadow-lg shadow-black/20 transition-transform hover:-translate-y-1 hover:bg-yellow-500 hover:shadow-xl md:bottom-6 md:right-6 md:h-14 md:w-14"
        aria-label="Contact Support"
      >
        <MessageCircle className="h-5 w-5 md:h-6 md:w-6" />
        <span className="absolute right-full mr-4 whitespace-nowrap rounded-lg bg-black px-3 py-1.5 text-sm font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 pointer-events-none">
          Contact Support
        </span>
      </a>
    </div>
  );
};

export default MainLayout;
