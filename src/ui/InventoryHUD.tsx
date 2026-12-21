import { useStoryStore } from "../store/useStoryStore"
import hiltImage from "../assets/hilt.png"
import memoryChipImage from "../assets/inventory/memory_chip.webp"
import dataDiscImage from "../assets/inventory/data_disc.webp"

function InventoryHUD() {
    const hasChip = useStoryStore((state) => state.hasChip)
    const hasDisc = useStoryStore((state) => state.hasDisc)
    const hasCoil = useStoryStore((state) => state.hasCoil)
    const hasHilt = useStoryStore((state) => state.hasHilt)

    const items = [
        { id: 'chip', label: 'Memory Chip', owned: hasChip, image: memoryChipImage },
        { id: 'disc', label: 'Data Disc', owned: hasDisc, image: dataDiscImage },
        { id: 'coil', label: 'Signal Coil', owned: hasCoil },
        { id: 'hilt', label: 'Hilt', owned: hasHilt, image: hiltImage },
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
