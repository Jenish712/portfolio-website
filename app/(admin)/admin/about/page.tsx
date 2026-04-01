import { getAboutForAdmin } from '@/lib/dal'
import { AboutForm } from '@/components/admin/forms/about-form'
import { createAboutIfNotExists } from '@/app/actions/about'

export default async function AdminAboutPage() {
  // Ensure about section exists
  await createAboutIfNotExists()

  const about = await getAboutForAdmin()

  if (!about) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Unable to load about section.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">About Section</h1>
        <p className="text-muted-foreground mt-1">
          Edit your profile information and bio
        </p>
      </div>

      <AboutForm about={about} />
    </div>
  )
}
