#!/usr/bin/env node
/**
 * Seed the shkoon-msrahiya-album-tour project
 */

require('dotenv').config({ path: '.env.local' })
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function seedProject() {
  try {
    console.log('🌱 Seeding shkoon-msrahiya-album-tour project...')
    
    // Create or update the project
    const project = await prisma.project.upsert({
      where: { uid: 'shkoon-msrahiya-album-tour' },
      update: {
        name: 'Crankdat',
        client: 'Meiosis',
        date: new Date('2023-12-01'),
        shortDescription: 'Msrahiya Album Tour',
        description: "Commissioned by Meiosis in 2023, the Msrahiya tour marked a powerful moment in Shkoon's evolution on stage. Built around themes of activism, freedom, and defiance against corruption, the performance became more than a concert. It became a statement.",
        country: 'Tour',
        city: 'World',
        mainMediaType: 'video',
        mainMediaUrl: 'https://res.cloudinary.com/jlago/video/upload/v1757564697/portfolio/shkoon-msrahiya-album-tour/hero/dqyffabksfulxtdtsjhj.mov',
        published: true
      },
      create: {
        uid: 'shkoon-msrahiya-album-tour',
        name: 'Crankdat',
        client: 'Meiosis',
        date: new Date('2023-12-01'),
        shortDescription: 'Msrahiya Album Tour',
        description: "Commissioned by Meiosis in 2023, the Msrahiya tour marked a powerful moment in Shkoon's evolution on stage. Built around themes of activism, freedom, and defiance against corruption, the performance became more than a concert. It became a statement.",
        country: 'Tour',
        city: 'World',
        mainMediaType: 'video',
        mainMediaUrl: 'https://res.cloudinary.com/jlago/video/upload/v1757564697/portfolio/shkoon-msrahiya-album-tour/hero/dqyffabksfulxtdtsjhj.mov',
        published: true
      }
    })

    // Add categories
    const categoryNames = ['Content Development', 'Digital Art and Visuals', 'Creative Direction']
    
    // Remove existing categories for this project
    await prisma.projectCategory.deleteMany({
      where: { projectId: project.id }
    })

    // Add new categories
    for (const categoryName of categoryNames) {
      const category = await prisma.category.findFirst({
        where: { name: categoryName }
      })
      
      if (category) {
        await prisma.projectCategory.create({
          data: {
            projectId: project.id,
            categoryId: category.id
          }
        })
      }
    }

    console.log('✅ Project seeded successfully:', project.name)
    
  } catch (error) {
    console.error('❌ Error seeding project:', error)
  } finally {
    await prisma.$disconnect()
  }
}

seedProject()
