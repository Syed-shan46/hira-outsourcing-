import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Phone,
  Copy,
  Check,
  Building2,
  BadgeCheck,
  Sparkles,
  ChevronDown,
  ChevronUp,
  User,
  ShieldCheck,
  ArrowLeft,
  MapPin,
  Calendar,
  Briefcase,
  PackageCheck,
  Globe,
  Truck,
  Award,
} from 'lucide-react';
import { memberAPI, CRM_ORIGIN } from '../services/trackingApi';

interface PublicMember {
  _id: string;
  name: string;
  employeeId?: string;
  role?: string;
  department?: string;
  designation?: string;
  avatar?: string;
  about?: string;
  skills?: string[];
  phone?: string;
  email?: string;
  employmentStatus?: string;
  dateOfJoining?: string;
  location?: string;
  joinedAt?: string | null;
}

const ROLE_LABELS: Record<string, string> = {
  hr: 'Human Resources',
  manager: 'Manager',
  admin: 'Administrator',
  management_coordinator: 'Management Coordinator',
  logistics_coordinator: 'Logistics Coordinator',
  logistics_controller: 'Logistics Controller',
  shipping_coordinator: 'Shipping Coordinator',
  accounts_finance: 'Accounts & Finance',
  logistics_warehouse_executive: 'Logistics & Warehouse Executive',
  lead_assigner: 'Lead Coordinator',
  employee: 'Trading Executive',
};

function resolveMemberRoleTitle(member: PublicMember): { roleTitle: string; departmentName: string } {
  const rawDesignation = (member.designation || '').trim();
  const rawDepartment = (member.department || '').trim();
  const mappedDepartment = /^sales$/i.test(rawDepartment) ? 'Trading Executive' : rawDepartment;

  if (rawDesignation && !/^sales$/i.test(rawDesignation)) {
    return { roleTitle: rawDesignation, departmentName: mappedDepartment };
  }
  if (mappedDepartment) {
    return { roleTitle: mappedDepartment, departmentName: mappedDepartment };
  }
  const roleKey = (member.role || '').trim().toLowerCase();
  return {
    roleTitle: ROLE_LABELS[roleKey] || 'Trading Executive',
    departmentName: '',
  };
}

function resolveAvatarUrl(avatar?: string): string {
  if (!avatar) return '';
  const trimmed = String(avatar).trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  return `${CRM_ORIGIN}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

function formatJoinedLabel(dateOfJoining?: string, joinedAt?: string | null): string {
  const raw = (dateOfJoining || '').trim() || (joinedAt || '').trim();
  if (!raw) return '';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export default function MemberProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [member, setMember] = useState<PublicMember | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAllRoles, setShowAllRoles] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) {
      setError('Member ID is required.');
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError('');

    memberAPI
      .getPublicProfile(id)
      .then((res) => {
        if (!active) return;
        setMember(res.data?.member || null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Member profile not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const profileUrl = member?._id
    ? `https://hiraoutsourcing.com/member/${member._id}`
    : window.location.href;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-600 rounded-full animate-spin" />
          <p className="text-xs font-semibold tracking-wider uppercase text-slate-500">
            Loading Member Profile...
          </p>
        </div>
      </div>
    );
  }

  if (error || !member) {
    return (
      <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center mx-auto mb-4">
            <User className="w-7 h-7 text-rose-500" />
          </div>
          <h1 className="text-lg font-bold text-slate-900 mb-2">Profile Unavailable</h1>
          <p className="text-sm text-slate-500 mb-6">
            {error || 'This team member profile could not be found.'}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
          >
            <ArrowLeft size={14} />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const avatarUrl = resolveAvatarUrl(member.avatar);
  const skills = Array.isArray(member.skills)
    ? member.skills.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const visibleSkills = showAllRoles ? skills : skills.slice(0, 10);
  const initial = (member.name || 'M').trim().charAt(0).toUpperCase();
  const firstName = (member.name || 'Our Specialist').trim().split(/\s+/)[0];
  const { roleTitle, departmentName } = resolveMemberRoleTitle(member);
  const joinedLabel = formatJoinedLabel(member.dateOfJoining, member.joinedAt);

  return (
    <div className="min-h-[75vh] bg-gradient-to-b from-slate-50 via-white to-slate-50 py-10 px-4">
      <div className="w-full max-w-lg mx-auto space-y-4">
        {/* Verified Banner */}
        <div className="flex items-center justify-between px-1">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <ShieldCheck size={14} className="text-emerald-600" />
            Verified HIRA Team Member
          </div>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors cursor-pointer shadow-xs"
          >
            {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Share Link'}
          </button>
        </div>

        {/* Main Identity Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm text-center">
          <div className="relative w-24 h-24 mx-auto">
            <div className="w-24 h-24 rounded-full overflow-hidden shadow-md ring-4 ring-indigo-50 bg-indigo-50 flex items-center justify-center">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={member.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl font-black text-indigo-600">{initial}</span>
              )}
            </div>
            <span
              title="Verified Official Representative"
              className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow-sm"
            >
              <BadgeCheck size={15} className="text-white" />
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold text-slate-900 tracking-tight">
            {member.name}
          </h1>

          <div className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold">
            <Briefcase size={13} />
            {roleTitle}
          </div>

          {departmentName && departmentName.toLowerCase() !== roleTitle.toLowerCase() && (
            <div className="mt-1.5 flex items-center justify-center gap-1 text-xs font-medium text-slate-500">
              <Building2 size={12} />
              <span>{departmentName}</span>
            </div>
          )}

          {/* Key Staff Badges */}
          <div className="mt-4 flex items-center justify-center gap-2 flex-wrap">
            {member.employeeId && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                <BadgeCheck size={13} className="text-emerald-600" />
                ID: {member.employeeId}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {member.employmentStatus || 'Active'}
            </span>
            {member.location && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                <MapPin size={12} className="text-slate-500" />
                {member.location}
              </span>
            )}
            {joinedLabel && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                <Calendar size={12} className="text-slate-500" />
                Since {joinedLabel}
              </span>
            )}
          </div>

          {/* Direct Call Action */}
          {member.phone && (
            <div className="mt-6 pt-5 border-t border-slate-100 flex justify-center">
              <a
                href={`tel:${member.phone}`}
                className="w-full sm:w-auto min-w-[200px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition-colors shadow-sm"
              >
                <Phone size={16} />
                Call {firstName}
              </a>
            </div>
          )}
        </div>

        {/* About & Expertise Card */}
        {(member.about || skills.length > 0) && (
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={15} className="text-indigo-600" />
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                About & Expertise
              </h2>
            </div>

            {member.about && (
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {member.about}
              </p>
            )}

            {skills.length > 0 && (
              <div className={member.about ? 'mt-4' : ''}>
                <div className="flex flex-wrap gap-1.5">
                  {visibleSkills.map((role, idx) => (
                    <span
                      key={`${role}-${idx}`}
                      className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-semibold"
                    >
                      {role}
                    </span>
                  ))}
                </div>
                {skills.length > 10 && (
                  <button
                    type="button"
                    onClick={() => setShowAllRoles((prev) => !prev)}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                  >
                    {showAllRoles ? (
                      <>
                        Show less <ChevronUp size={14} />
                      </>
                    ) : (
                      <>
                        Show more (+{skills.length - 10}) <ChevronDown size={14} />
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* How Staff Can Help / Official Highlights */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Award size={15} className="text-indigo-600" />
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              How {firstName} Can Assist You
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs mb-1">
                <Globe size={14} className="text-indigo-600 shrink-0" />
                Direct Global Sourcing
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Verified factory connections, product sourcing, and competitive price negotiation.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs mb-1">
                <PackageCheck size={14} className="text-emerald-600 shrink-0" />
                Quality Assurance
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Sample verification and pre-shipment quality inspection before dispatch.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs mb-1">
                <Truck size={14} className="text-blue-600 shrink-0" />
                Doorstep Logistics
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                End-to-end air & sea freight coordination with customs clearance support.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-xs mb-1">
                <ShieldCheck size={14} className="text-emerald-600 shrink-0" />
                Official Representative
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Authorized HIRA Outsourcing team member for transparent, reliable trade support.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
            <Link
              to="/tracking"
              className="text-xs font-bold text-slate-700 hover:text-indigo-600 transition-colors"
            >
              Track Your Order →
            </Link>
            <Link
              to="/quote"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              Request a Quote →
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 pt-2">
          hiraoutsourcing.com • HIRA Outsourcing
        </p>
      </div>
    </div>
  );
}
