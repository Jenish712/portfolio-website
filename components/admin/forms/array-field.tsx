'use client'

import { Plus, X } from 'lucide-react'
import { inputClassFlex } from '@/lib/utils/styles'

interface ArrayFieldProps {
  label: string
  values: string[]
  onChange: (values: string[]) => void
  placeholder?: string
}

export function ArrayField({ label, values, onChange, placeholder }: ArrayFieldProps) {
  function addItem() {
    onChange([...values, ''])
  }

  function removeItem(index: number) {
    onChange(values.filter((_, i) => i !== index))
  }

  function updateItem(index: number, value: string) {
    onChange(values.map((v, i) => (i === index ? value : v)))
  }

  return (
    <div>
      <label className="block text-sm font-medium text-foreground mb-2">
        {label}
      </label>
      <div className="space-y-2">
        {values.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="text"
              value={item}
              onChange={(e) => updateItem(index, e.target.value)}
              placeholder={placeholder || 'Enter item'}
              className={inputClassFlex}
            />
            <button
              type="button"
              onClick={() => removeItem(index)}
              className="p-2 text-muted-foreground hover:text-red-600 transition-colors"
              title="Remove"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1 text-sm text-primary hover:text-primary/80"
        >
          <Plus className="w-4 h-4" />
          Add item
        </button>
      </div>
    </div>
  )
}
