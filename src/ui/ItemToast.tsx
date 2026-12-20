import { useEffect } from "react"
import { useStoryStore } from "../store/useStoryStore"

// Slide in (0.4s) + on screen (5s) + slide out (0.4s), matches .item-toast in story.css
const TOAST_DURATION_MS = 5800

function ItemToast() {
    const itemToast = useStoryStore((state) => state.itemToast)
    const clearItemToast = useStoryStore((state) => state.clearItemToast)

    useEffect(() => {
        if (!itemToast) return
        const timeout = window.setTimeout(clearItemToast, TOAST_DURATION_MS)
        return () => window.clearTimeout(timeout)
    }, [itemToast, clearItemToast])

    if (!itemToast) return null

    return (
        <div className="item-toast" key={itemToast.title}>
            {itemToast.image && <img src={itemToast.image} alt="" />}
            <span>{itemToast.title}</span>
        </div>
    )
}

export default ItemToast
