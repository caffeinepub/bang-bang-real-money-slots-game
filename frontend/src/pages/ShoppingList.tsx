import { useState } from 'react';
import { ShoppingCart, Plus, Trash2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useGetShoppingList, useAddShoppingItem, useMarkItemPurchased, useRemoveShoppingItem } from '@/hooks/useQueries';
import type { ShoppingItem } from '../backend';

export default function ShoppingList() {
    const { data: items = [], isLoading } = useGetShoppingList();
    const addItem = useAddShoppingItem();
    const markPurchased = useMarkItemPurchased();
    const removeItem = useRemoveShoppingItem();

    const [itemName, setItemName] = useState('');
    const [quantity, setQuantity] = useState('1');

    const handleAdd = async () => {
        if (!itemName.trim()) return;
        await addItem.mutateAsync({ name: itemName.trim(), quantity: BigInt(parseInt(quantity) || 1) });
        setItemName('');
        setQuantity('1');
    };

    const pending = items.filter(i => !i.purchased);
    const purchased = items.filter(i => i.purchased);

    return (
        <div className="px-4 md:px-8 py-6 max-w-3xl mx-auto animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                    <ShoppingCart size={22} className="text-purple-600" />
                </div>
                <div>
                    <h1 className="font-poppins font-bold text-2xl text-foreground">Shopping List</h1>
                    <p className="text-sm text-muted-foreground">Shared family shopping list</p>
                </div>
                <div className="ml-auto flex gap-2">
                    <Badge variant="secondary" className="font-bold">{pending.length} left</Badge>
                    {purchased.length > 0 && <Badge variant="outline" className="font-bold text-muted-foreground">{purchased.length} done</Badge>}
                </div>
            </div>

            {/* Add Item Form */}
            <div className="bg-card border border-border rounded-2xl p-4 shadow-card mb-6">
                <h2 className="font-poppins font-bold text-base text-foreground mb-3">Add Item</h2>
                <div className="flex gap-2">
                    <Input
                        placeholder="Item name (e.g. Milk)"
                        value={itemName}
                        onChange={e => setItemName(e.target.value)}
                        className="rounded-xl flex-1"
                        onKeyDown={e => e.key === 'Enter' && handleAdd()}
                    />
                    <Input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={quantity}
                        onChange={e => setQuantity(e.target.value)}
                        className="rounded-xl w-20"
                    />
                    <Button onClick={handleAdd} disabled={!itemName.trim() || addItem.isPending} className="rounded-xl font-bold gap-1">
                        <Plus size={16} />
                        {addItem.isPending ? '...' : 'Add'}
                    </Button>
                </div>
            </div>

            {isLoading ? (
                <div className="space-y-2">
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-14 rounded-xl" />)}
                </div>
            ) : items.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                    <span className="text-5xl block mb-3">🛒</span>
                    <p className="font-semibold text-lg">Your list is empty</p>
                    <p className="text-sm">Add items above to get started!</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {/* Pending Items */}
                    {pending.length > 0 && (
                        <div>
                            <h3 className="font-poppins font-bold text-foreground mb-2 flex items-center gap-2">
                                <Package size={16} className="text-primary" /> To Buy
                            </h3>
                            <div className="space-y-2">
                                {pending.map(item => (
                                    <ShoppingItemRow
                                        key={item.id.toString()}
                                        item={item}
                                        onCheck={() => markPurchased.mutate(item.id)}
                                        onRemove={() => removeItem.mutate(item.id)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Purchased Items */}
                    {purchased.length > 0 && (
                        <div>
                            <h3 className="font-poppins font-bold text-muted-foreground mb-2 flex items-center gap-2">
                                ✅ Purchased
                            </h3>
                            <div className="space-y-2 opacity-70">
                                {purchased.map(item => (
                                    <ShoppingItemRow
                                        key={item.id.toString()}
                                        item={item}
                                        onCheck={() => {}}
                                        onRemove={() => removeItem.mutate(item.id)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function ShoppingItemRow({ item, onCheck, onRemove }: { item: ShoppingItem; onCheck: () => void; onRemove: () => void }) {
    return (
        <div className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${item.purchased ? 'bg-muted/30 border-border' : 'bg-card border-border hover:border-primary/30 shadow-xs'}`}>
            <Checkbox
                checked={item.purchased}
                onCheckedChange={() => !item.purchased && onCheck()}
                disabled={item.purchased}
                className="rounded-md"
            />
            <div className="flex-1 min-w-0">
                <p className={`font-semibold text-sm ${item.purchased ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                    {item.name}
                </p>
                {item.quantity > BigInt(1) && (
                    <p className="text-xs text-muted-foreground">Qty: {item.quantity.toString()}</p>
                )}
            </div>
            <Button
                variant="ghost"
                size="icon"
                onClick={onRemove}
                className="rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 w-8 h-8"
            >
                <Trash2 size={14} />
            </Button>
        </div>
    );
}
