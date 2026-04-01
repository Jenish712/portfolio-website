import { PrismaClient, ProjectStatus } from '@prisma/client'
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

  // 6. Create sample projects
  const projects = [
    {
      id: 'proj-stm32-motor-controller',
      title: 'STM32-Based Motor Controller',
      slug: 'stm32-motor-controller',
      category: 'Firmware',
      summary: 'Industrial-grade 3-phase BLDC motor controller with field-oriented control (FOC) and CAN communication',
      description: `<h2>Overview</h2><p>Designed and implemented a production-ready motor controller for industrial automation. Features real-time FOC algorithm running at 20kHz control loop, comprehensive fault protection, and CAN-based configuration interface.</p><h2>Key Features</h2><ul><li>Field-Oriented Control (FOC) with space vector modulation</li><li>Current sensing and protection (overcurrent, overvoltage, thermal)</li><li>CAN 2.0B interface for configuration and monitoring</li><li>Bootloader for field updates via CAN</li><li>Extensive automated testing with hardware-in-the-loop</li></ul><h2>Technical Challenges</h2><p>Achieved deterministic 20kHz control loop timing using FreeRTOS with careful interrupt priority design. Implemented comprehensive fault handling to meet industrial safety requirements.</p>`,
      tech: ['STM32G474', 'FreeRTOS', 'CAN', 'C', 'CMSIS-DSP', 'STM32CubeIDE'],
      tags: ['Motor Control', 'Real-Time', 'Industrial', 'Embedded'],
      highlights: ['20kHz FOC control loop', 'Production deployment in 50+ units', 'Zero field failures in 18 months'],
      status: ProjectStatus.published,
      featured: true,
    },
    {
      id: 'proj-iot-sensor-platform',
      title: 'IoT Sensor Platform with MQTT',
      slug: 'iot-sensor-platform',
      category: 'IoT',
      summary: 'Low-power wireless sensor network for industrial monitoring with ESP32 and secure MQTT over TLS',
      description: `<h2>Overview</h2><p>Developed a scalable IoT sensor platform for industrial environment monitoring. System features battery-powered ESP32 nodes with various sensors, secure MQTT communication, and cloud dashboard integration.</p><h2>Architecture</h2><ul><li>ESP32-based sensor nodes with deep sleep (3-year battery life)</li><li>MQTT over TLS with certificate-based auth</li><li>OTA firmware updates with rollback protection</li><li>Time-series database (InfluxDB) for sensor data</li><li>React dashboard for real-time monitoring</li></ul><h2>Results</h2><p>Deployed in 3 manufacturing facilities with 120+ sensor nodes. Reduced manual monitoring costs by 85% and detected equipment failures 2-4 hours earlier than previous methods.</p>`,
      tech: ['ESP32', 'MQTT', 'FreeRTOS', 'TLS', 'React', 'InfluxDB', 'Python'],
      tags: ['IoT', 'Wireless', 'Security', 'Cloud'],
      highlights: ['3-year battery life', '120+ nodes deployed', '99.7% uptime'],
      status: ProjectStatus.published,
      featured: true,
    },
    {
      id: 'proj-modbus-rtu-gateway',
      title: 'Modbus RTU/TCP Gateway',
      slug: 'modbus-gateway',
      category: 'Firmware',
      summary: 'Industrial protocol gateway bridging legacy Modbus RTU devices to modern Ethernet networks',
      description: `<h2>Overview</h2><p>Built a robust Modbus RTU to Modbus TCP gateway for industrial automation. Bridges legacy RS-485 equipment to modern Ethernet-based SCADA systems with protocol translation and data buffering.</p><h2>Implementation</h2><ul><li>STM32H7 with dual Ethernet ports for redundancy</li><li>Hardware RS-485 with automatic direction control</li><li>Multi-client Modbus TCP server (up to 16 connections)</li><li>Request queuing and response caching</li><li>Web UI for configuration and diagnostics</li></ul><h2>Protocol Handling</h2><p>Implemented full Modbus RTU master and TCP server roles with comprehensive error handling. Automatic retry logic and timeout management for unreliable RS-485 networks.</p>`,
      tech: ['STM32H7', 'Modbus RTU', 'Modbus TCP', 'RS-485', 'lwIP', 'C'],
      tags: ['Industrial', 'Protocols', 'Gateway', 'Networking'],
      highlights: ['16 simultaneous TCP clients', 'Zero data loss in 9 months', 'Used in 12 facilities'],
      status: ProjectStatus.published,
      featured: true,
    },
    {
      id: 'proj-nrf52-ble-beacon',
      title: 'BLE Asset Tracking System',
      slug: 'ble-asset-tracking',
      category: 'IoT',
      summary: 'Ultra-low-power BLE beacon system for warehouse asset tracking with 5-year battery life',
      description: `<h2>Overview</h2><p>Designed battery-powered BLE beacons for warehouse asset tracking. System uses Nordic nRF52832 with optimized power management achieving 5+ year battery life from a single CR2032 coin cell.</p><h2>Power Optimization</h2><ul><li>Custom advertising schedule (1Hz when moving, 0.1Hz when stationary)</li><li>Accelerometer wake-on-motion for power savings</li><li>Optimized connection parameters for firmware updates</li><li>Average power consumption: 12µA</li></ul><h2>Deployment</h2><p>500+ beacons deployed across 3 warehouse locations. Mobile app for Android/iOS reads beacon data and updates cloud inventory system in real-time.</p>`,
      tech: ['nRF52832', 'BLE', 'C', 'Segger Embedded Studio', 'React Native'],
      tags: ['BLE', 'Low Power', 'Asset Tracking', 'Wireless'],
      highlights: ['5-year battery life', '500+ units deployed', '12µA average power'],
      status: ProjectStatus.published,
      featured: false,
    },
  ]

  for (const project of projects) {
    await prisma.project.upsert({
      where: { id: project.id },
      update: {
        title: project.title,
        slug: project.slug,
        category: project.category,
        summary: project.summary,
        description: project.description,
        tech: project.tech,
        tags: project.tags,
        highlights: project.highlights,
        featured: project.featured,
      },
      create: project,
    })
  }
  console.log('Created projects')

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
