import { ConsentStatus, InstitutionType, PrismaClient, RecordType, Role, } from "@prisma/client";
import { hashPassword } from "../src/lib/password.js";
const prisma = new PrismaClient();
async function main() {
    console.log("Seeding One Nation One Health Record (ABHA) database...");
    // Clear existing data in dependency order for idempotent seeding
    await prisma.auditLog.deleteMany();
    await prisma.consent.deleteMany();
    await prisma.healthRecord.deleteMany();
    await prisma.doctorProfile.deleteMany();
    await prisma.patientProfile.deleteMany();
    await prisma.user.deleteMany();
    await prisma.institution.deleteMany();
    // 1. Seed 3 Institutions (HOSPITAL, PHARMACY, LAB)
    const hospital = await prisma.institution.create({
        data: {
            name: "AIIMS National Medical Centre",
            type: InstitutionType.HOSPITAL,
            city: "New Delhi",
        },
    });
    const pharmacy = await prisma.institution.create({
        data: {
            name: "Jan Aushadhi Central Pharmacy",
            type: InstitutionType.PHARMACY,
            city: "Mumbai",
        },
    });
    const lab = await prisma.institution.create({
        data: {
            name: "National Diagnostics & Pathology Lab",
            type: InstitutionType.LAB,
            city: "Bengaluru",
        },
    });
    const defaultPasswordHash = hashPassword("Abha@2026");
    // 2. Seed 1 Admin
    const adminUser = await prisma.user.create({
        data: {
            name: "System Administrator",
            email: "admin@abha.gov.in",
            passwordHash: defaultPasswordHash,
            role: Role.ADMIN,
        },
    });
    // 3. Seed 3 Doctors
    const doctorSeeds = [
        {
            name: "Dr. Ananya Sharma",
            email: "dr.ananya@aiims.in",
            registrationNo: "MCI-2018-44102",
            specialization: "Cardiology",
            institutionId: hospital.id,
        },
        {
            name: "Dr. Rajesh Nair",
            email: "dr.rajesh@aiims.in",
            registrationNo: "MCI-2015-31890",
            specialization: "Internal Medicine",
            institutionId: hospital.id,
        },
        {
            name: "Dr. Meera Iyer",
            email: "dr.meera@aiims.in",
            registrationNo: "MCI-2020-58214",
            specialization: "Endocrinology",
            institutionId: hospital.id,
        },
    ];
    const doctors = [];
    for (const doc of doctorSeeds) {
        const user = await prisma.user.create({
            data: {
                name: doc.name,
                email: doc.email,
                passwordHash: defaultPasswordHash,
                role: Role.DOCTOR,
                institutionId: doc.institutionId,
                doctorProfile: {
                    create: {
                        registrationNo: doc.registrationNo,
                        specialization: doc.specialization,
                        institutionId: doc.institutionId,
                    },
                },
            },
            include: { doctorProfile: true },
        });
        doctors.push(user);
    }
    // 4. Seed 2 Pharmacy Users
    const pharmacyUsers = [];
    for (const pharm of [
        { name: "Vikram Deshmukh", email: "pharm1@janaushadhi.in" },
        { name: "Priya Kulkarni", email: "pharm2@janaushadhi.in" },
    ]) {
        const user = await prisma.user.create({
            data: {
                name: pharm.name,
                email: pharm.email,
                passwordHash: defaultPasswordHash,
                role: Role.PHARMACY,
                institutionId: pharmacy.id,
            },
        });
        pharmacyUsers.push(user);
    }
    // 5. Seed 2 Lab Users
    const labUsers = [];
    for (const labStaff of [
        { name: "Suresh Menon", email: "lab1@natdiag.in" },
        { name: "Kavita Rao", email: "lab2@natdiag.in" },
    ]) {
        const user = await prisma.user.create({
            data: {
                name: labStaff.name,
                email: labStaff.email,
                passwordHash: defaultPasswordHash,
                role: Role.LAB,
                institutionId: lab.id,
            },
        });
        labUsers.push(user);
    }
    // 6. Seed 5 Patients (14-digit ABHA numbers)
    const patientSeeds = [
        {
            name: "Aarav Patel",
            abhaNumber: "14000000000001",
            abhaAddress: "aarav.patel@abdm",
            dob: new Date("1990-04-15"),
            gender: "Male",
            bloodGroup: "O+",
        },
        {
            name: "Diya Verma",
            abhaNumber: "14000000000002",
            abhaAddress: "diya.verma@abdm",
            dob: new Date("1985-09-22"),
            gender: "Female",
            bloodGroup: "A+",
        },
        {
            name: "Rohan Das",
            abhaNumber: "14000000000003",
            abhaAddress: "rohan.das@abdm",
            dob: new Date("1978-11-03"),
            gender: "Male",
            bloodGroup: "B+",
        },
        {
            name: "Sneha Reddy",
            abhaNumber: "14000000000004",
            abhaAddress: "sneha.reddy@abdm",
            dob: new Date("1995-02-18"),
            gender: "Female",
            bloodGroup: "AB+",
        },
        {
            name: "Kabir Singh",
            abhaNumber: "14000000000005",
            abhaAddress: "kabir.singh@abdm",
            dob: new Date("1967-07-30"),
            gender: "Male",
            bloodGroup: "O-",
        },
    ];
    const patients = [];
    for (const pat of patientSeeds) {
        const user = await prisma.user.create({
            data: {
                name: pat.name,
                role: Role.PATIENT,
                patientProfile: {
                    create: {
                        abhaNumber: pat.abhaNumber,
                        abhaAddress: pat.abhaAddress,
                        dob: pat.dob,
                        gender: pat.gender,
                        bloodGroup: pat.bloodGroup,
                    },
                },
            },
            include: { patientProfile: true },
        });
        patients.push(user);
    }
    // 7. Seed Consents (mix of APPROVED, PENDING, REVOKED, and expired)
    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const lastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    await prisma.consent.createMany({
        data: [
            {
                patientId: patients[0].patientProfile.id,
                doctorId: doctors[0].doctorProfile.id,
                status: ConsentStatus.APPROVED,
                expiresAt: nextMonth,
            },
            {
                patientId: patients[1].patientProfile.id,
                doctorId: doctors[0].doctorProfile.id,
                status: ConsentStatus.APPROVED,
                expiresAt: nextMonth,
            },
            {
                patientId: patients[2].patientProfile.id,
                doctorId: doctors[0].doctorProfile.id,
                status: ConsentStatus.PENDING,
                expiresAt: nextMonth,
            },
            {
                patientId: patients[3].patientProfile.id,
                doctorId: doctors[0].doctorProfile.id,
                status: ConsentStatus.REVOKED,
                expiresAt: nextMonth,
            },
            {
                patientId: patients[4].patientProfile.id,
                doctorId: doctors[0].doctorProfile.id,
                status: ConsentStatus.APPROVED,
                expiresAt: lastWeek, // Expired consent for testing RBAC gate
            },
            {
                patientId: patients[0].patientProfile.id,
                doctorId: doctors[1].doctorProfile.id,
                status: ConsentStatus.APPROVED,
                expiresAt: nextMonth,
            },
        ],
    });
    // 8. Seed 20 Sample Health Records (4 per patient across institutions & types)
    const recordTemplates = [
        {
            type: RecordType.CONSULTATION,
            title: "Cardiology Outpatient Evaluation",
            summary: "Routine ECG normal sinus rhythm; BP 122/78 mmHg. Advised annual follow-up.",
            institutionId: hospital.id,
            createdById: doctors[0].id,
        },
        {
            type: RecordType.PRESCRIPTION,
            title: "Antihypertensive Maintenance Rx",
            summary: "Telmisartan 40mg OD for 30 days. Dispensed with counselling on hydration.",
            institutionId: pharmacy.id,
            createdById: pharmacyUsers[0].id,
        },
        {
            type: RecordType.LAB_REPORT,
            title: "Complete Blood Count & Lipid Panel",
            summary: "Hb 14.2 g/dL, LDL 98 mg/dL, HDL 52 mg/dL. All parameters within reference range.",
            institutionId: lab.id,
            createdById: labUsers[0].id,
            fileUrl: "/reports/cbc-lipid-sample.pdf",
        },
        {
            type: RecordType.CONSULTATION,
            title: "Annual Preventive Health Check",
            summary: "General physical exam unremarkable. Recommended vitamin D3 supplementation.",
            institutionId: hospital.id,
            createdById: doctors[1].id,
        },
    ];
    const recordsToCreate = [];
    for (let pIdx = 0; pIdx < patients.length; pIdx++) {
        const patientProfileId = patients[pIdx].patientProfile.id;
        for (let rIdx = 0; rIdx < recordTemplates.length; rIdx++) {
            const tpl = recordTemplates[rIdx];
            recordsToCreate.push({
                patientId: patientProfileId,
                institutionId: tpl.institutionId,
                createdById: rIdx === 1
                    ? pharmacyUsers[pIdx % pharmacyUsers.length].id
                    : rIdx === 2
                        ? labUsers[pIdx % labUsers.length].id
                        : doctors[(pIdx + rIdx) % doctors.length].id,
                type: tpl.type,
                title: `${tpl.title} (#${pIdx + 1}.${rIdx + 1})`,
                summary: tpl.summary,
                fileUrl: tpl.fileUrl ?? null,
            });
        }
    }
    await prisma.healthRecord.createMany({ data: recordsToCreate });
    // 9. Seed initial AuditLog entries
    await prisma.auditLog.createMany({
        data: [
            {
                actorId: adminUser.id,
                action: "SEED_PLATFORM_INITIALIZED",
            },
            {
                actorId: doctors[0].id,
                action: "VIEW_PATIENT_RECORDS",
                targetPatientId: patients[0].patientProfile.id,
            },
            {
                actorId: labUsers[0].id,
                action: "UPLOAD_LAB_REPORT",
                targetPatientId: patients[0].patientProfile.id,
            },
        ],
    });
    console.log("Seed completed: 1 admin, 3 institutions, 3 doctors, 5 patients, 2 pharmacy, 2 lab, 20 health records.");
}
main()
    .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
