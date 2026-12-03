import { useEffect, useState } from 'react'
import {
	Button,
	Dialog,
	DialogActions,
	DialogBody,
	DialogContent,
	DialogSurface,
	DialogTitle,
	Field,
	Input,
} from '@fluentui/react-components'

export default function CountryModal({ isOpen = false, country = null, onSubmit, onClose }) {
	const [name, setName] = useState(country?.name ?? '')
	const [currency, setCurrency] = useState(country?.currency ?? '')
	const isEditing = Boolean(country)

	useEffect(() => {
		setName(country?.name ?? '')
	}, [country])

	const handleSubmit = async (event) => {
		event.preventDefault()
		const trimmedName = name.trim()
		const trimmedCurrency = currency.trim() 
		if (!trimmedName || !trimmedCurrency) return

		await onSubmit?.({ name: trimmedName, currency: trimmedCurrency })
	}

	return (
		<Dialog
			open={isOpen}
			onOpenChange={(_, data) => {
				if (!data.open) onClose?.()
			}}
		>
			<DialogSurface>
				<form onSubmit={handleSubmit}>
					<DialogBody>
						<DialogTitle>{isEditing ? 'Edit Country' : 'Add Country'}</DialogTitle>
						<DialogContent>
							<Field label="Name" required>
								<Input
									autoFocus
									value={name}
									onChange={(_, data) => setName(data.value)}
									placeholder="Enter country name"
								/>
							</Field>
							<Field label="Currency" required>
								<Input
									value={currency}
									onChange={(_, data) => setCurrency(data.value)}
									placeholder="Enter currency"
								/>
							</Field>
						</DialogContent>
						<DialogActions>
							<Button type="button" onClick={onClose}>Cancel</Button>
							<Button type="submit" appearance="primary" disabled={!name.trim() || !currency.trim()}>
								{isEditing ? 'Save' : 'Add'}
							</Button>
						</DialogActions>
					</DialogBody>
				</form>
			</DialogSurface>
		</Dialog>
	)
}
