import { useLanguage } from '../../i18n/LanguageContext';
import type { ComplaintPriority, ComplaintStatus } from '../../types/portal';

const STATUS_STYLES: Record<ComplaintStatus, string> = {
  SUBMITTED: 'bg-[#EEF2F0] text-[#2D4039] border-[#C9D6D0]',
  UNDER_VERIFICATION: 'bg-[#FEF7E0] text-[#7A5400] border-[#F0D388]',
  ASSIGNED: 'bg-[#E6F3EE] text-[#14533F] border-[#A7D5C2]',
  UNDER_INSPECTION: 'bg-[#EBF4FA] text-[#154B70] border-[#B4D4EA]',
  ACTION_IN_PROGRESS: 'bg-[#FFF3E6] text-[#8C4303] border-[#F0C294]',
  ATR_SUBMITTED: 'bg-[#EDF5E8] text-[#265C1C] border-[#B4D8A6]',
  RESOLVED: 'bg-[#DFF4E8] text-[#0E5434] border-[#8FD1AE]',
  CLOSED: 'bg-[#14533F] text-white border-[#14533F]',
  REJECTED: 'bg-[#FCEAEA] text-[#8F1D1D] border-[#EAB5B5]',
};

const PRIORITY_STYLES: Record<ComplaintPriority, string> = {
  NORMAL: 'bg-[#F1F5F3] text-[#395047] border-[#CFDAD4]',
  HIGH: 'bg-[#FFF4E5] text-[#9A4A00] border-[#F2C68A]',
  EMERGENCY: 'bg-[#FDECEC] text-[#9B1C1C] border-[#ECA9A9]',
};

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  const { t } = useLanguage();
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold border whitespace-nowrap ${STATUS_STYLES[status]}`}
    >
      {t(`st_${status}`)}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: ComplaintPriority }) {
  const { t } = useLanguage();
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border whitespace-nowrap ${PRIORITY_STYLES[priority]}`}
    >
      {t(`pri_${priority}`)}
    </span>
  );
}
