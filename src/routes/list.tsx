import { createFileRoute } from '@tanstack/react-router'
import { EntriesList } from '@/pages/EntriesList'
import { loadEntries } from '@/api/api'

export const Route = createFileRoute('/list')({
  component: EntriesList,
  loader: async () => {
    const response = await loadEntries('note')
    return response.data
  },
})
