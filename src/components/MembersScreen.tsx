import { useMemo, useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import { SECTOR_TEMPLATES } from '../data/patidarData';
import { Language, MemberRecord, SectorId } from '../types/app';

interface MembersScreenProps {
  lang: Language;
  activeSector: SectorId;
  members: MemberRecord[];
  isAdminAuthenticated: boolean;
  onOpenAdminPanel?: () => void;
}

function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function MembersScreen({
  lang,
  activeSector,
  members,
  isAdminAuthenticated,
  onOpenAdminPanel,
}: MembersScreenProps) {
  const [search, setSearch] = useState('');
  const template = SECTOR_TEMPLATES[activeSector];
  const orgTitle = lang === 'hi' ? template.orgNameHi : template.orgName;

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.nameHi.toLowerCase().includes(q) ||
        m.village.toLowerCase().includes(q)
    );
  }, [members, search]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-lg sm:text-xl font-bold text-[#0B1B36]">
            {lang === 'hi' ? 'सक्रिय सदस्य एवं ग्राहक सूची' : 'Members & Client Directory'}
          </h1>
          <p className="text-xs text-slate-500">
            {orgTitle} · {members.length} {lang === 'hi' ? 'सदस्य' : 'Members'}
          </p>
        </div>

        {isAdminAuthenticated && onOpenAdminPanel && (
          <button
            type="button"
            onClick={onOpenAdminPanel}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-xl min-h-[44px] cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{lang === 'hi' ? 'एडमिन सदस्य प्रबंधन' : 'Manage in Admin'}</span>
          </button>
        )}
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === 'hi' ? 'नाम या गांव से खोजें...' : 'Search member or village...'
            }
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#2563EB]"
          />
        </div>

        <div className="divide-y divide-slate-100">
          {filteredMembers.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              {search.trim()
                ? lang === 'hi'
                  ? 'खोज से कोई सदस्य नहीं मिला।'
                  : 'No members match your search.'
                : lang === 'hi'
                  ? 'अभी कोई सदस्य दर्ज नहीं है।'
                  : 'No members added yet.'}
            </div>
          ) : (
            filteredMembers.map((member) => (
              <div
                key={member.id}
                className="py-3.5 flex items-center justify-between gap-3 min-h-[64px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#0B1B36] text-[#FBBF24] text-xs font-bold flex items-center justify-center shrink-0">
                    {member.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0B1B36] truncate">
                      {lang === 'hi' ? member.nameHi : member.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {lang === 'hi' ? member.roleHi : member.role} · {member.village} ·{' '}
                      {member.phone}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-[#15803D] tabular-nums shrink-0">
                  {formatRupees(member.totalContribution)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
