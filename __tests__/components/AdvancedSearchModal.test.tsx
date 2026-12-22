import React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AdvancedSearchModal from '../../components/AdvancedSearchModal'

const defaultProps = {
  isOpen: true,
  onClose: jest.fn(),
  onApplyFilters: jest.fn(),
  categories: ['Art', 'Gaming', 'Music'],
  collections: ['Bored Ape Yacht Club', 'CryptoPunks'],
}

describe('AdvancedSearchModal', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders the search controls when open', () => {
    render(<AdvancedSearchModal {...defaultProps} />)

    expect(screen.getByRole('heading', { name: /advanced search/i })).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Search by name...')).toBeInTheDocument()
    expect(screen.getByLabelText('Category')).toBeInTheDocument()
    expect(screen.getByLabelText('Collection')).toBeInTheDocument()
    expect(screen.getByLabelText('On Sale Only')).toBeInTheDocument()
    expect(screen.getByLabelText('Has Offers')).toBeInTheDocument()
  })

  it('does not render when closed', () => {
    render(<AdvancedSearchModal {...defaultProps} isOpen={false} />)
    expect(screen.queryByRole('heading', { name: /advanced search/i })).not.toBeInTheDocument()
  })

  it('closes when the backdrop or close control is activated', async () => {
    const user = userEvent.setup()
    render(<AdvancedSearchModal {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /close advanced search/i }))
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: /close search filters/i }))
    expect(defaultProps.onClose).toHaveBeenCalledTimes(2)
  })

  it('updates basic search, price, and status filters', async () => {
    const user = userEvent.setup()
    render(<AdvancedSearchModal {...defaultProps} />)

    const name = screen.getByPlaceholderText('Search by name...')
    const description = screen.getByPlaceholderText('Search in description...')
    const minPrice = screen.getByPlaceholderText('0.001')
    const maxPrice = screen.getByPlaceholderText('10.0')
    const onSale = screen.getByLabelText('On Sale Only')
    const hasOffers = screen.getByLabelText('Has Offers')

    await user.type(name, 'Cosmic')
    await user.type(description, 'space artwork')
    await user.type(minPrice, '0.5')
    await user.type(maxPrice, '5')
    await user.click(onSale)
    await user.click(hasOffers)

    expect(name).toHaveValue('Cosmic')
    expect(description).toHaveValue('space artwork')
    expect(minPrice).toHaveValue(0.5)
    expect(maxPrice).toHaveValue(5)
    expect(onSale).toBeChecked()
    expect(hasOffers).toBeChecked()
  })

  it('updates category, collection, rarity, and sort selections', async () => {
    const user = userEvent.setup()
    render(<AdvancedSearchModal {...defaultProps} />)

    await user.selectOptions(screen.getByLabelText('Category'), 'Art')
    await user.selectOptions(screen.getByLabelText('Collection'), 'Bored Ape Yacht Club')
    await user.selectOptions(screen.getByLabelText('Rarity'), 'Rare')
    await user.selectOptions(screen.getByLabelText('Sort by'), 'price-low')

    expect(screen.getByLabelText('Category')).toHaveValue('Art')
    expect(screen.getByLabelText('Collection')).toHaveValue('Bored Ape Yacht Club')
    expect(screen.getByLabelText('Rarity')).toHaveValue('Rare')
    expect(screen.getByLabelText('Sort by')).toHaveValue('price-low')
  })

  it('adds and removes custom attributes', async () => {
    const user = userEvent.setup()
    render(<AdvancedSearchModal {...defaultProps} />)

    await user.type(screen.getByLabelText('Attribute trait'), 'Background')
    await user.type(screen.getByLabelText('Attribute value'), 'Blue')
    await user.click(screen.getByRole('button', { name: 'Add' }))

    const attribute = screen.getByTestId('attribute-0')
    expect(within(attribute).getByText('Background:')).toBeInTheDocument()
    expect(within(attribute).getByText('Blue')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /remove background attribute/i }))
    expect(screen.queryByTestId('attribute-0')).not.toBeInTheDocument()
  })

  it('does not add an incomplete attribute', async () => {
    const user = userEvent.setup()
    render(<AdvancedSearchModal {...defaultProps} />)

    await user.type(screen.getByLabelText('Attribute trait'), 'Background')
    await user.click(screen.getByRole('button', { name: 'Add' }))

    expect(screen.queryByTestId('attribute-0')).not.toBeInTheDocument()
  })

  it('resets all filter values', async () => {
    const user = userEvent.setup()
    render(<AdvancedSearchModal {...defaultProps} />)

    const name = screen.getByPlaceholderText('Search by name...')
    const minPrice = screen.getByPlaceholderText('0.001')
    await user.type(name, 'Cosmic')
    await user.type(minPrice, '0.5')
    await user.click(screen.getByRole('button', { name: 'Reset All' }))

    expect(name).toHaveValue('')
    expect(minPrice).toHaveValue(null)
  })

  it('applies the selected filters and closes the modal', async () => {
    const user = userEvent.setup()
    render(<AdvancedSearchModal {...defaultProps} />)

    await user.type(screen.getByPlaceholderText('Search by name...'), 'Cosmic')
    await user.selectOptions(screen.getByLabelText('Category'), 'Art')
    await user.click(screen.getByRole('button', { name: /apply filters/i }))

    expect(defaultProps.onApplyFilters).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Cosmic',
        category: 'Art',
        sortBy: 'newest',
        attributes: [],
        onSale: false,
        hasOffers: false,
      })
    )
    expect(defaultProps.onClose).toHaveBeenCalledTimes(1)
  })
})
