export default function CategoryFilter({ categories, value, onChange }) {
  return (
    <div className="filters" role="tablist" aria-label="Filter by category">
      <button
        type="button"
        role="tab"
        aria-selected={!value}
        className={`filter${!value ? ' filter--active' : ''}`}
        onClick={() => onChange('')}
      >
        All
      </button>
      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          role="tab"
          aria-selected={value === category.slug}
          className={`filter${value === category.slug ? ' filter--active' : ''}`}
          onClick={() => onChange(category.slug)}
        >
          {category.name}
        </button>
      ))}
    </div>
  )
}
