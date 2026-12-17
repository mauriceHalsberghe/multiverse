import { useEffect } from "react"
import { useStoryStore } from "../store/useStoryStore"
import hiltImage from "../assets/hilt.png"

const TOAST_DURATION_MS = 3000

function InventoryHUD() {
    const hasChip = useStoryStore((state) => state.hasChip)
    const hasDisc = useStoryStore((state) => state.hasDisc)
    const hasCoil = useStoryStore((state) => state.hasCoil)
    const hasHilt = useStoryStore((state) => state.hasHilt)
    const itemToast = useStoryStore((state) => state.itemToast)
    const clearItemToast = useStoryStore((state) => state.clearItemToast)

    useEffect(() => {
        if (!itemToast) return
        const timeout = window.setTimeout(clearItemToast, TOAST_DURATION_MS)
        return () => window.clearTimeout(timeout)
    }, [itemToast, clearItemToast])

    const items = [
        { id: 'chip', label: 'Memory Chip', owned: hasChip },
        { id: 'disc', label: 'Data Disc', owned: hasDisc },
        { id: 'coil', label: 'Signal Coil', owned: hasCoil },
        { id: 'hilt', label: 'Hilt', owned: hasHilt, image: hiltImage },
    ].filter((item) => item.owned)

    return (
        <>
            {items.length > 0 && (
                <ul className="inventory-hud">
                    {items.map((item) => (
                        <li key={item.id} className="inventory-hud__item" title={item.label}>
                            {item.image
                                ? <img src={item.image} alt={item.label} />
                                : <span>{item.label}</span>
                            }
                        </li>
                    ))}
                </ul>
            )}

            {itemToast && (
                <div className="item-toast" key={itemToast.title}>
                    {itemToast.image && <img src={itemToast.image} alt="" />}
                    <span>{itemToast.title}</span>
                </div>
            )}
        </>
    )
}

export default InventoryHUD
