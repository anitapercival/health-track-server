import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

async function main() {
  const dataDir = path.join(__dirname, "seedData");

  const clinicians = JSON.parse(fs.readFileSync(path.join(dataDir, "clinicians.json"), "utf-8"));
  const patients = JSON.parse(fs.readFileSync(path.join(dataDir, "patients.json"), "utf-8"));
  const appointments = JSON.parse(fs.readFileSync(path.join(dataDir, "appointments.json"), "utf-8"));
  const adminTasks = JSON.parse(fs.readFileSync(path.join(dataDir, "admin_tasks.json"), "utf-8"));

  // Insert Clinicians
  for (const c of clinicians) {
    await prisma.clinician.create({
      data: {
        name: c.name,
        role: c.role,
        sessionsPerWeek: c.sessions_per_week,
        isActive: c.is_active,
      },
    });
  }

  // Insert Patients
  for (const p of patients) {
    await prisma.patient.create({
      data: {
        name: p.name,
        nhsNumber: p.nhs_number,
        ageBand: p.age_band,
        gender: p.gender,
        deprivationIndex: p.deprivation_index,
      },
    });
  }

  // Insert Appointments
  for (const a of appointments) {
    // Convert appointment_date + appointment_time to a Date object
    const appointmentDateTime = new Date(`${a.appointment_date}T${a.appointment_time}:00Z`);

    await prisma.appointment.create({
      data: {
        patientId: a.patient_id,
        clinicianId: a.clinician_id,
        appointmentDate: appointmentDateTime,
        appointmentTime: a.appointment_time,
        durationMinutes: a.duration_minutes,
        type: a.type,
        status: a.status,
      },
    });
  }

  // Insert Admin Tasks
  for (const t of adminTasks) {
    await prisma.adminTask.create({
      data: {
        clinicianId: t.clinician_id,
        type: t.type,
        status: t.status,
        createdAt: new Date(t.created_at),
        completedAt: t.completed_at ? new Date(t.completed_at) : null,
      },
    });
  }

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
