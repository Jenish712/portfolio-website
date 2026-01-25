import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

// Standalone PrismaClient for seeding (bypasses lib/db.ts singleton)
const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // 1. Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@portfolio.local' },
    update: {},
    create: {
      email: 'admin@portfolio.local',
      hashedPassword,
      name: 'Admin',
    },
  })
  console.log('Created admin user:', admin.email)

  // 2. Create About section (from src-old-cra/data/profile.js)
  const about = await prisma.about.upsert({
    where: { id: 'main-about' },
    update: {},
    create: {
      id: 'main-about',
      name: 'Jenish Gajera',
      title: 'Embedded Firmware & Systems Engineer',
      summary: 'Embedded developer focused on real-time firmware, MCU bring-up, and reliable field deployments. I design and ship production firmware for power electronics and industrial control.',
      location: 'Oshawa, ON, Canada',
      email: 'jenishgajera712@gmail.com',
    },
  })
  console.log('Created about section')

  // 3. Create social links
  const socials = [
    { label: 'GitHub', href: 'https://github.com/', icon: 'Github', order: 0 },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/', icon: 'Linkedin', order: 1 },
    { label: 'Email', href: 'mailto:jenishgajera712@gmail.com', icon: 'Mail', order: 2 },
  ]

  for (const social of socials) {
    await prisma.social.upsert({
      where: { id: `social-${social.label.toLowerCase()}` },
      update: social,
      create: { id: `social-${social.label.toLowerCase()}`, ...social },
    })
  }
  console.log('Created social links')

  // 4. Create skills (from src-old-cra/data/skills.js)
  const skills = [
    { group: 'MCUs / SoCs', items: ['STM32G4 / STM32H7', 'STM32MP1', 'ATmega1608 / ATmega4809', 'ESP32', 'nRF52'], order: 0 },
    { group: 'Protocols', items: ['UART', 'SPI', 'I2C', 'CAN', 'RS-485', 'Modbus RTU/TCP', 'TCP/IP stack, MQTT', 'BLE'], order: 1 },
    { group: 'Languages', items: ['C', 'C++', 'Python (tooling, automation, testing)', 'React', 'JavaScript', 'HTML/CSS'], order: 2 },
    { group: 'RTOS / Bare-Metal', items: ['FreeRTOS (tasks, queues, semaphores, timers)', 'Bare-metal firmware design', 'Interrupt design and ISR safety'], order: 3 },
    { group: 'Embedded Linux / BSP', items: ['Yocto Project', 'Device Tree, U-Boot', 'Kernel module basics, driver integration'], order: 4 },
    { group: 'Tooling', items: ['PlatformIO, CMake, GCC/Clang', 'GDB, Git, Ceedling, CTest', 'GitHub Actions (CI/CD)'], order: 5 },
    { group: 'Connectivity / Security', items: ['OTA update flows', 'Secure boot concepts', 'Basic encryption and firmware signing'], order: 6 },
    { group: 'Debug / Instrumentation', items: ['JTAG/SWD debugging', 'Logic analyzer', 'Oscilloscope', 'Serial trace'], order: 7 },
    { group: 'System Architecture', items: ['FSM design patterns', 'HAL/LL layering', 'Real-time control system design', 'Industrial safety & protection standards (IEC/UL awareness)'], order: 8 },
  ]

  for (const skill of skills) {
    const id = `skill-${skill.group.toLowerCase().replace(/[^a-z0-9]/g, '-')}`
    await prisma.skill.upsert({
      where: { id },
      update: { group: skill.group, items: skill.items, order: skill.order },
      create: { id, group: skill.group, items: skill.items, order: skill.order },
    })
  }
  console.log('Created skills')

  // 5. Create experience entries (from src-old-cra/data/experience.js)
  const experiences = [
    {
      id: 'exp-ta-ontario-tech',
      role: 'Teaching Assistant',
      org: 'Ontario Tech University',
      location: 'Ontario, Canada',
      period: 'Aug 2024 - Dec 2024',
      bullets: [
        {
          text: 'Systems Programming (SOFE 3200) - Tutorials & Labs',
          nested: [
            'Conducted tutorials and lab sessions to help students understand system-level programming concepts, including process management, memory management, and synchronization.',
            'Designed and graded quizzes and assignments to assess students\' grasp of low-level programming and operating system interactions.',
            'Provided one-on-one support, debugging assistance, and insights into best practices for systems programming in C and Linux environments.',
          ]
        },
        {
          text: 'Distributed Systems (SOFE 4790) - Lab',
          nested: [
            'Guided students through hands-on labs covering containerization, microservices, and cloud-based distributed systems.',
            'Assisted in implementing scalable and fault-tolerant distributed applications using Docker, Kubernetes, and messaging protocols.',
            'Offered technical support on concurrency, networking, and load balancing strategies in distributed environments.',
          ]
        },
      ],
      order: 0,
    },
    {
      id: 'exp-helics',
      role: 'R&D Embedded Firmware Developer',
      org: 'Hindustan Electronics Line Control Systems (HELICS)',
      location: 'India',
      period: 'Apr 2022 - Mar 2024',
      bullets: [
        'Developed real-time firmware for industrial automation and safety-critical electronics.',
        'Designed firmware for Microchip AVR MCUs (Mega-0, AVRDA/DB/DD) in real-time control applications.',
        {
          text: 'Completed 7+ embedded firmware projects, including:',
          nested: [
            'Servo Stabilizers: Integrated TTT & DOSAP for advanced voltage regulation.',
            'Earth-Leakage Circuit Breaker (ELCB): Developed firmware for leakage detection & auto shutoff.',
            'Smart Motor Starters: Engineered control logic for single/three-phase motors with water level monitoring.',
            'IoT Remote Monitoring: Integrated MQTT & Google Cloud for real-time diagnostics.',
          ]
        },
        'Debugged & optimized firmware using JTAG, Oscilloscope, and Logic Analyzer, improving fault detection efficiency.',
      ],
      order: 1,
    },
    {
      id: 'exp-quad-softtech',
      role: 'Jr. Embedded Firmware Engineer',
      org: 'Quad SoftTech',
      location: 'India',
      period: 'Dec 2021 - Mar 2022',
      bullets: [
        'Developed real-time firmware for industrial automation systems in textile & diamond industries.',
        'Optimized automation logic, enhancing machine efficiency, accuracy, and power usage.',
        'Enhanced embedded-to-cloud connectivity, enabling data-driven operational improvements.',
      ],
      order: 2,
    },
  ]

  for (const exp of experiences) {
    await prisma.experience.upsert({
      where: { id: exp.id },
      update: {
        role: exp.role,
        org: exp.org,
        location: exp.location,
        period: exp.period,
        bullets: exp.bullets,
        order: exp.order,
      },
      create: exp,
    })
  }
  console.log('Created experience entries')

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
