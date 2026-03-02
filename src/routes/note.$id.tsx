import { createFileRoute } from '@tanstack/react-router'
import { EntryDetail } from '@/pages/EntryDetail'
import { loadEntries } from '@/api/api'

export const Route = createFileRoute('/note/$id')({
  component: EntryDetail,
  loader: async ({ params }) => {
    const response = await loadEntries()
    const entry = response.data.find(e => e.id === params.id)
    
    if (!entry) {
      throw new Error('Entry not found')
    }
    
    return entry
  },
})
