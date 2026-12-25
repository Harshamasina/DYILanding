import type { ReferenceItem } from '@/components/ui/ReferenceList';

/* The six Part 11-aligned controls. One list for both places they appear:
   the ribbon on the home page (ComplianceRibbon) and the full account on
   /pricing/ (ComplianceControls), so the wording cannot drift apart. These
   are product capabilities, not a compliance certification. */
export const COMPLIANCE_ITEMS: ReferenceItem[] = [
    {
        title: 'Reason-for-Change on Every Edit',
        description:
            'Critical field edits require a documented reason before saving. No silent changes.',
    },
    {
        title: 'Full Audit Trail',
        description:
            'Every change logged: who, what, when, and the before/after diff.',
    },
    {
        title: 'Electronic Signatures',
        description:
            'Re-authentication prompt before approval actions and high-risk operations.',
    },
    {
        title: 'Append-Only Audit Records',
        description:
            'Audit history is append-only. The application exposes no edit or delete path, so records stay read-only.',
    },
    {
        title: 'Role-Based Access Control',
        description:
            'Admin, Attorney, Paralegal, Viewer, Inventor: granular permissions enforced server-side.',
    },
    {
        title: 'Secure Document Management',
        description:
            'Version-controlled uploads with presigned downloads and full delete audit trail.',
    },
];
