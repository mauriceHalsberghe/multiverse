import memoryChipImage from "../../assets/inventory/memory_chip.webp"
import dataDiscImage from "../../assets/inventory/data_disc.webp"
import intakeVentImage from "../../assets/inventory/intake_vent.webp"
import cargoCrateImage from "../../assets/inventory/cargo_crate.webp"
import { CARGO_IDS, isStepAtLeast, useStoryStore } from "../../store/useStoryStore"

function InventoryHUD() {
    const step = useStoryStore((state) => state.step)
    const chipInstalled = useStoryStore((state) => state.chipInstalled)
    const cargoCount = useStoryStore((state) => state.cargoFound.length)

    const hasChip = step === 'return_r2' && !chipInstalled
    const hasDisc = isStepAtLeast(step, 'visit_ben') && step !== 'epilogue'
    const hasVent = step === 'return_vent'
    const hasCargo = cargoCount > 0 && !isStepAtLeast(step, 'board_falcon')

    const items = [
        { id: 'chip', label: 'Memory Chip', owned: hasChip, image: memoryChipImage },
        { id: 'disc', label: 'Data Disc', owned: hasDisc, image: dataDiscImage },
        { id: 'vent', label: 'Intake Vent', owned: hasVent, image: intakeVentImage },
        {
            id: 'cargo',
            label: `Cargo ${cargoCount}/${CARGO_IDS.length}`,
            owned: hasCargo,
            image: cargoCrateImage,
        },
    ].filter((item) => item.owned)

    if (items.length === 0) return null

    return (
        <div className="inventory-hud">
            <h2>Inventory</h2>
            <ul>
                {items.map((item) => (
                    <li key={item.id} className="inventory-hud__item" title={item.label}>
                        { item.image &&
                            <img src={item.image} alt={item.label} />
                        }
                        <span>{item.label}</span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default InventoryHUD
