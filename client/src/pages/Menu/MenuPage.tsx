import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
   Box,
   Typography,
   Button,
   Stack,
   Snackbar,
   Alert,
   Tabs,
   Tab,
   Divider,
   TextField,
   InputAdornment,
   Accordion,
   AccordionSummary,
   AccordionDetails,
   FormControl,
   FormLabel,
   RadioGroup,
   FormControlLabel,
   Radio,
   Slider,
   Chip,
   IconButton,
   Skeleton,
   Paper,
   Grid,
   Card,
   CardContent,
} from "@mui/material";
import {
   Search as SearchIcon,
   FilterList as FilterIcon,
   ExpandMore as ExpandMoreIcon,
   Clear as ClearIcon,
} from "@mui/icons-material";
import MenuItemForm, { MenuItemFormValues } from "../../components/menu/MenuItemForm";
import { menuAPI } from "../../services/api";
import { MenuItem } from "../../types";
import MenuItemsGrid from "../../components/menu/MenuItemsGrid";
import CartButton from "../../components/cart/CartButton";
import CartDrawer from "../../components/cart/CartDrawer";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../store/store";
import { fetchMenuItems, fetchCategories, createMenuItem as createMenuItemThunk, updateMenuItem as updateMenuItemThunk, deleteMenuItem as deleteMenuItemThunk } from "../../store/slices/menuSlice";
import { useSearchParams } from "react-router-dom";
import { useDebounce } from "../../hooks/useDebounce";

// Interface for filters
interface MenuFilters {
   search: string;
   availability: 'all' | 'available' | 'unavailable';
   priceRange: [number, number];
   maxPrepTime: number;
   category: string;
}

// Default filter values
const DEFAULT_FILTERS: MenuFilters = {
   search: '',
   availability: 'all',
   priceRange: [0, 100],
   maxPrepTime: 120,
   category: 'all',
};

const MenuPage: React.FC = () => {
   const dispatch = useDispatch<AppDispatch>();
   const [searchParams, setSearchParams] = useSearchParams();

   // Redux state
   const { items, categories, loading, error } = useSelector((state: RootState) => state.menu);
   const userRole = useSelector((state: RootState) => state.auth.user?.role);

   // Local component state
   const [createOpen, setCreateOpen] = useState(false);
   const [creating, setCreating] = useState(false);
   const [formError, setFormError] = useState<string | null>(null);
   const [initialValues, setInitialValues] = useState<MenuItemFormValues | null>(null);
   const [isViewMode, setIsViewMode] = useState(false);
   const [editingItemId, setEditingItemId] = useState<string | null>(null); // Track the ID of the item being edited
   const [snack, setSnack] = useState<{ open: boolean; message: string; severity: "success" | "error" }>({
      open: false,
      message: "",
      severity: "success",
   });

   // Filter and search state
   const [filters, setFilters] = useState<MenuFilters>({
      search: searchParams.get('search') || DEFAULT_FILTERS.search,
      availability: (searchParams.get('availability') as MenuFilters['availability']) || DEFAULT_FILTERS.availability,
      priceRange: searchParams.get('priceMin') && searchParams.get('priceMax')
         ? [Number(searchParams.get('priceMin')), Number(searchParams.get('priceMax'))]
         : DEFAULT_FILTERS.priceRange,
      maxPrepTime: Number(searchParams.get('maxPrepTime')) || DEFAULT_FILTERS.maxPrepTime,
      category: searchParams.get('category') || DEFAULT_FILTERS.category,
   });

   const [showFilters, setShowFilters] = useState(false);

   type TabKey = "todos" | "prato-do-dia" | "bebidas" | "proteinas" | "acompanhamentos" | "sobremesas" | "outros";
   const [tab, setTab] = useState<TabKey>((searchParams.get('tab') as TabKey) || "todos");

   // Debounced search term
   const debouncedSearch = useDebounce(filters.search, 300);

   // Load data using Redux
   useEffect(() => {
      dispatch(fetchMenuItems());
      dispatch(fetchCategories());
   }, [dispatch]);

   // Update URL params when filters change
   useEffect(() => {
      const params = new URLSearchParams();

      if (filters.search) params.set('search', filters.search);
      if (filters.availability !== 'all') params.set('availability', filters.availability);
      if (filters.priceRange[0] !== DEFAULT_FILTERS.priceRange[0]) params.set('priceMin', filters.priceRange[0].toString());
      if (filters.priceRange[1] !== DEFAULT_FILTERS.priceRange[1]) params.set('priceMax', filters.priceRange[1].toString());
      if (filters.maxPrepTime !== DEFAULT_FILTERS.maxPrepTime) params.set('maxPrepTime', filters.maxPrepTime.toString());
      if (filters.category !== 'all') params.set('category', filters.category);
      if (tab !== 'todos') params.set('tab', tab);

      setSearchParams(params);
   }, [filters, tab, setSearchParams]);

   // Filter and search logic
   const filteredItems = useMemo(() => {
      let result = [...items];

      // Text search
      if (debouncedSearch) {
         const searchLower = debouncedSearch.toLowerCase();
         result = result.filter(item =>
            item.name.toLowerCase().includes(searchLower) ||
            (item.description && item.description.toLowerCase().includes(searchLower)) ||
            (item.category?.name && item.category.name.toLowerCase().includes(searchLower))
         );
      }

      // Availability filter
      if (filters.availability !== 'all') {
         result = result.filter(item =>
            filters.availability === 'available' ? item.available : !item.available
         );
      }

      // Price range filter
      result = result.filter(item =>
         item.price >= filters.priceRange[0] && item.price <= filters.priceRange[1]
      );

      // Preparation time filter
      if (filters.maxPrepTime < 120) {
         result = result.filter(item =>
            !item.preparationTime || item.preparationTime <= filters.maxPrepTime
         );
      }

      // Category filter
      if (filters.category !== 'all') {
         result = result.filter(item => item.categoryId === filters.category);
      }

      return result;
   }, [items, debouncedSearch, filters]);

   // Get price range from items
   const priceRange = useMemo(() => {
      if (items.length === 0) return [0, 100];
      const prices = items.map(item => item.price);
      return [Math.min(...prices), Math.max(...prices)];
   }, [items]);

   // Reset filters function
   const resetFilters = () => {
      setFilters(DEFAULT_FILTERS);
      setTab('todos');
   };

   // Count active filters
   const activeFiltersCount = useMemo(() => {
      let count = 0;
      if (filters.search) count++;
      if (filters.availability !== 'all') count++;
      if (filters.priceRange[0] !== DEFAULT_FILTERS.priceRange[0] || filters.priceRange[1] !== DEFAULT_FILTERS.priceRange[1]) count++;
      if (filters.maxPrepTime !== DEFAULT_FILTERS.maxPrepTime) count++;
      if (filters.category !== 'all') count++;
      return count;
   }, [filters]);

   // Helper function to create new item with preset category
   const createNewItem = (categoryId?: string) => {
      setIsViewMode(false);
      setEditingItemId(null); // Clear editing ID for new items
      setInitialValues({
         name: "",
         description: "",
         price: "",
         categoryId: categoryId || "",
         available: true,
         preparationTime: "",
         image: "",
         isBase: false,
         isProteina: false,
         isAcompanhamento: false,
         isBebida: false,
      });
      setCreateOpen(true);
   };

   // Helper function to filter items by category
   const filterItemsByCategory = useCallback((items: MenuItem[]) => {
      const lower = (s?: string) => (s || "").toLowerCase();
      return {
         bebidas: items.filter((i) => i.isBebida || lower(i.category?.name).includes("bebida")),
         proteinas: items.filter((i) => i.isProteina || lower(i.category?.name).includes("prote")),
         acompanhamentos: items.filter((i) => i.isAcompanhamento || lower(i.category?.name).includes("acompanha")),
         pratoDoDia: items.filter((i) => i.isPratoDoDia || lower(i.category?.name).includes("prato do dia")),
         sobremesas: items.filter((i) => lower(i.category?.name).includes("sobremesas")),
         outros: items.filter((i) => lower(i.category?.name) === "outros"),
      };
   }, []);

   const ensurePresetCategory = async (name: string, description?: string) => {
      try {
         // existe?
         const existing = categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
         let target = existing;
         if (!existing) {
            const created = await menuAPI.createCategory({ name, description });
            dispatch(fetchCategories()); // Refresh categories
            target = created;
            setSnack({ open: true, message: `Categoria "${name}" criada`, severity: "success" });
         }
         if (target) {
            // Ajustar toggles conforme tipo
            const toggles: Partial<MenuItemFormValues> = {};
            const lower = name.toLowerCase();
            if (lower.includes("bebida")) toggles.isBebida = true;
            if (lower.includes("prote")) toggles.isProteina = true;
            if (lower.includes("acompanha")) toggles.isAcompanhamento = true;
            if (lower.includes("prato do dia")) toggles.isBase = true;

            // Switch to corresponding tab
            if (lower.includes("bebida")) setTab("bebidas");
            else if (lower.includes("prote")) setTab("proteinas");
            else if (lower.includes("acompanha")) setTab("acompanhamentos");
            else if (lower.includes("sobremesas")) setTab("sobremesas");
            else if (lower.includes("prato do dia")) setTab("prato-do-dia");
            else if (lower === "outros") setTab("outros");

            // Create new item with this category and appropriate toggles
            createNewItem(target.id);
            if (initialValues) {
               setInitialValues(prev => prev ? ({ ...prev, ...toggles }) : null);
            }
         }
      } catch (e: any) {
         setSnack({
            open: true,
            message: e?.response?.data?.message || e.message || "Erro ao criar categoria",
            severity: "error",
         });
      }
   };

   return (
      <Box>
         <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Box>
               <Typography variant="h4" gutterBottom fontWeight="bold">
                  Cardápio
               </Typography>
               <Typography variant="subtitle1" color="text.secondary">
                  Gerencie os itens do menu do restaurante
               </Typography>
            </Box>

            {userRole === "ADMIN" && (
               <Button
                  variant="contained"
                  onClick={() => createNewItem()}
                  disabled={loading}
               >
                  Novo Item
               </Button>
            )}
         </Box>

         {/* Search and Filters Section */}
         <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
            <Stack spacing={2}>
               {/* Search Bar */}
               <TextField
                  placeholder="Buscar por nome, descrição ou categoria..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  InputProps={{
                     startAdornment: (
                        <InputAdornment position="start">
                           <SearchIcon color="action" />
                        </InputAdornment>
                     ),
                     endAdornment: filters.search && (
                        <InputAdornment position="end">
                           <IconButton
                              size="small"
                              onClick={() => setFilters(prev => ({ ...prev, search: '' }))}
                           >
                              <ClearIcon />
                           </IconButton>
                        </InputAdornment>
                     ),
                  }}
                  sx={{ backgroundColor: 'background.paper' }}
               />

               {/* Quick Filters Row */}
               <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Button
                     startIcon={<FilterIcon />}
                     endIcon={activeFiltersCount > 0 && (
                        <Chip
                           label={activeFiltersCount}
                           size="small"
                           color="primary"
                           sx={{ height: 20, minWidth: 20 }}
                        />
                     )}
                     onClick={() => setShowFilters(!showFilters)}
                     variant={showFilters ? "contained" : "outlined"}
                     size="small"
                  >
                     Filtros
                  </Button>

                  {/* Availability Quick Filter */}
                  <Button
                     size="small"
                     variant={filters.availability === 'available' ? "contained" : "outlined"}
                     color={filters.availability === 'available' ? "success" : "inherit"}
                     onClick={() => setFilters(prev => ({
                        ...prev,
                        availability: prev.availability === 'available' ? 'all' : 'available'
                     }))}
                  >
                     Disponíveis
                  </Button>

                  <Button
                     size="small"
                     variant={filters.availability === 'unavailable' ? "contained" : "outlined"}
                     color={filters.availability === 'unavailable' ? "error" : "inherit"}
                     onClick={() => setFilters(prev => ({
                        ...prev,
                        availability: prev.availability === 'unavailable' ? 'all' : 'unavailable'
                     }))}
                  >
                     Indisponíveis
                  </Button>

                  {activeFiltersCount > 0 && (
                     <Button
                        size="small"
                        onClick={resetFilters}
                        color="error"
                        startIcon={<ClearIcon />}
                     >
                        Limpar Filtros
                     </Button>
                  )}
               </Stack>

               {/* Advanced Filters Accordion */}
               {showFilters && (
                  <Accordion disableGutters elevation={0}>
                     <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="subtitle2">Filtros Avançados</Typography>
                     </AccordionSummary>
                     <AccordionDetails>
                        <Stack spacing={3}>
                           {/* Category Filter */}
                           <FormControl>
                              <FormLabel>Categoria</FormLabel>
                              <RadioGroup
                                 row
                                 value={filters.category}
                                 onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                              >
                                 <FormControlLabel value="all" control={<Radio />} label="Todas" />
                                 {categories.map(category => (
                                    <FormControlLabel
                                       key={category.id}
                                       value={category.id}
                                       control={<Radio />}
                                       label={category.name}
                                    />
                                 ))}
                              </RadioGroup>
                           </FormControl>

                           {/* Price Range Filter */}
                           <FormControl>
                              <FormLabel>Faixa de Preço (R$)</FormLabel>
                              <Box sx={{ px: 2, mt: 1 }}>
                                 <Slider
                                    value={filters.priceRange}
                                    onChange={(_, value) => setFilters(prev => ({
                                       ...prev,
                                       priceRange: value as [number, number]
                                    }))}
                                    valueLabelDisplay="auto"
                                    min={priceRange[0]}
                                    max={priceRange[1]}
                                    step={0.5}
                                    valueLabelFormat={(value) => `R$ ${value.toFixed(2)}`}
                                 />
                                 <Stack direction="row" justifyContent="space-between" sx={{ mt: 1 }}>
                                    <Typography variant="caption">R$ {filters.priceRange[0].toFixed(2)}</Typography>
                                    <Typography variant="caption">R$ {filters.priceRange[1].toFixed(2)}</Typography>
                                 </Stack>
                              </Box>
                           </FormControl>

                           {/* Preparation Time Filter */}
                           <FormControl>
                              <FormLabel>Tempo Máximo de Preparo (minutos)</FormLabel>
                              <Box sx={{ px: 2, mt: 1 }}>
                                 <Slider
                                    value={filters.maxPrepTime}
                                    onChange={(_, value) => setFilters(prev => ({
                                       ...prev,
                                       maxPrepTime: value as number
                                    }))}
                                    valueLabelDisplay="auto"
                                    min={5}
                                    max={120}
                                    step={5}
                                    marks={[{value: 15, label: '15min'}, {value: 30, label: '30min'}, {value: 60, label: '1h'}, {value: 120, label: '2h'}]}
                                    valueLabelFormat={(value) => `${value} min`}
                                 />
                              </Box>
                           </FormControl>
                        </Stack>
                     </AccordionDetails>
                  </Accordion>
               )}
            </Stack>
         </Paper>

         {/* Ações rápidas + abas para separar listagens */}
         <Box mb={2}>
            {userRole === "ADMIN" && (
               <>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                     Tipos rápidos
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                     <Button
                        size="small"
                        variant="outlined"
                        disabled={loading}
                        onClick={() => ensurePresetCategory("Prato do Dia")}
                     >
                        Prato do Dia
                     </Button>
                     <Button
                        size="small"
                        variant="outlined"
                        disabled={loading}
                        onClick={() => ensurePresetCategory("Bebidas")}
                     >
                        Bebidas
                     </Button>
                     <Button
                        size="small"
                        variant="outlined"
                        disabled={loading}
                        onClick={() => ensurePresetCategory("Proteínas")}
                     >
                        Proteínas
                     </Button>
                     <Button
                        size="small"
                        variant="outlined"
                        disabled={loading}
                        onClick={() => ensurePresetCategory("Acompanhamentos")}
                     >
                        Acompanhamentos
                     </Button>
                     <Button
                        size="small"
                        variant="outlined"
                        disabled={loading}
                        onClick={() => ensurePresetCategory("Sobremesas")}
                     >
                        Sobremesas
                     </Button>
                     <Button
                        size="small"
                        variant="outlined"
                        disabled={loading}
                        onClick={() => ensurePresetCategory("Outros")}
                     >
                        Outros
                     </Button>
                  </Stack>
                  <Divider sx={{ my: 2 }} />
               </>
            )}

            {/* Tabs dedicadas por listagem */}
            {(() => {
               const categorizedItems = filterItemsByCategory(filteredItems);
               const { bebidas, proteinas, acompanhamentos, pratoDoDia, sobremesas, outros } = categorizedItems;

               return (
                  <>
                     <Tabs
                        value={tab}
                        onChange={(_, v) => setTab(v)}
                        variant="scrollable"
                        scrollButtons="auto"
                        sx={{ mb: 1 }}
                     >
                        <Tab value="todos" label={`Todos (${filteredItems.length})`} />
                        <Tab value="bebidas" label={`Bebidas (${bebidas.length})`} />
                        <Tab value="prato-do-dia" label={`Prato do Dia (${pratoDoDia.length})`} />
                        <Tab value="proteinas" label={`Proteínas (${proteinas.length})`} />
                        <Tab value="acompanhamentos" label={`Acompanhamentos (${acompanhamentos.length})`} />
                        <Tab value="sobremesas" label={`Sobremesas (${sobremesas.length})`} />
                        <Tab value="outros" label={`Outros (${outros.length})`} />
                     </Tabs>
                  </>
               );
            })()}
         </Box>

         {loading ? (
            // Skeleton loading state
            <Grid container spacing={3}>
               {Array.from({ length: 8 }).map((_, index) => (
                  <Grid item xs={12} sm={6} md={2.4} key={index}>
                     <Card sx={{ height: "100%" }}>
                        <Skeleton variant="rectangular" height={200} />
                        <CardContent>
                           <Skeleton variant="text" height={32} width="70%" sx={{ mb: 1 }} />
                           <Skeleton variant="text" height={24} width="100%" sx={{ mb: 2 }} />
                           <Skeleton variant="text" height={28} width="40%" sx={{ mb: 2 }} />
                           <Skeleton variant="text" height={24} width="60%" />
                        </CardContent>
                     </Card>
                  </Grid>
               ))}
            </Grid>
         ) : error ? (
            <Box display="flex" flexDirection="column" alignItems="center" py={8}>
               <Typography color="error" variant="h6" gutterBottom>
                  Erro ao carregar cardápio
               </Typography>
               <Typography color="error" variant="body2" sx={{ mb: 2 }}>
                  {error}
               </Typography>
               <Button
                  variant="outlined"
                  onClick={() => dispatch(fetchMenuItems())}
               >
                  Tentar Novamente
               </Button>
            </Box>
         ) : filteredItems.length === 0 ? (
            // Empty state
            <Box display="flex" flexDirection="column" alignItems="center" py={8}>
               <Typography variant="h5" color="text.secondary" gutterBottom>
                  {debouncedSearch || activeFiltersCount > 0
                     ? 'Nenhum item encontrado'
                     : 'Nenhum item no cardápio'
                  }
               </Typography>
               <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center', maxWidth: 400 }}>
                  {debouncedSearch || activeFiltersCount > 0
                     ? 'Tente ajustar os filtros ou termos de busca para encontrar itens.'
                     : userRole === 'ADMIN'
                        ? 'Comece adicionando itens ao seu cardápio para que os clientes possam fazer pedidos.'
                        : 'O cardápio está sendo atualizado. Tente novamente em breve.'
                  }
               </Typography>
               {(debouncedSearch || activeFiltersCount > 0) && (
                  <Button
                     variant="outlined"
                     onClick={resetFilters}
                     startIcon={<ClearIcon />}
                  >
                     Limpar Filtros
                  </Button>
               )}
               {userRole === 'ADMIN' && !debouncedSearch && activeFiltersCount === 0 && (
                  <Button
                     variant="contained"
                     onClick={() => createNewItem()}
                  >
                     Adicionar Primeiro Item
                  </Button>
               )}
            </Box>
         ) : (
            (() => {
               const toGrid = (list: MenuItem[]) =>
                  list.map((i) => ({
                     id: i.id,
                     name: i.name,
                     description: i.description,
                     price: Number(i.price),
                     image: i.image,
                     available: i.available,
                     category: i.category ? { name: i.category.name } : undefined,
                     preparationTime: i.preparationTime,
                  }));
               const categorizedItems = filterItemsByCategory(filteredItems);
               const { bebidas, proteinas, acompanhamentos, pratoDoDia, sobremesas, outros } = categorizedItems;

               const byTab = {
                  todos: filteredItems,
                  "prato-do-dia": pratoDoDia,
                  bebidas,
                  proteinas,
                  acompanhamentos,
                  sobremesas,
                  outros,
               } as Record<TabKey, MenuItem[]>;

               const current = byTab[tab];
               return (
                  <MenuItemsGrid
                     items={toGrid(current)}
                     showCartActions={userRole === "RECEPCIONISTA"}
                     onEdit={userRole === "ADMIN" ? (item) => {
                        setIsViewMode(false);
                        const target = items.find((i) => i.id === item.id);
                        if (target) {
                           setEditingItemId(target.id); // Set the ID of the item being edited
                           setInitialValues({
                              name: target.name,
                              description: target.description || "",
                              price: target.price.toString(),
                              categoryId: target.categoryId,
                              available: target.available,
                              preparationTime: target.preparationTime ? target.preparationTime.toString() : "",
                              image: target.image || "",
                              isBase: target.isBase || false,
                              isProteina: target.isProteina || false,
                              isAcompanhamento: target.isAcompanhamento || false,
                              isBebida: target.isBebida || false,
                           });
                        }
                        setCreateOpen(true);
                     } : undefined}
                     onDelete={userRole === "ADMIN" ? async (item) => {
                        if (!window.confirm(`Remover o item "${item.name}"?`)) return;
                        try {
                           await dispatch(deleteMenuItemThunk(item.id));
                           setSnack({
                              open: true,
                              message: "Item removido com sucesso",
                              severity: "success",
                           });
                        } catch (e: any) {
                           setSnack({
                              open: true,
                              message: e?.response?.data?.message || e.message || "Erro ao remover item",
                              severity: "error",
                           });
                        }
                     } : undefined}
                     onView={(item) => {
                        setIsViewMode(true);
                        setEditingItemId(null); // View mode doesn't edit, so clear editing ID
                        setCreateOpen(true);
                        const target = items.find((i) => i.id === item.id);
                        if (target) {
                           setInitialValues({
                              name: target.name,
                              description: target.description || "",
                              price: target.price.toString(),
                              categoryId: target.categoryId,
                              available: target.available,
                              preparationTime: target.preparationTime ? target.preparationTime.toString() : "",
                              image: target.image || "",
                              isBase: target.isBase || false,
                              isProteina: target.isProteina || false,
                              isAcompanhamento: target.isAcompanhamento || false,
                              isBebida: target.isBebida || false,
                           });
                        }
                     }}
                  />
               );
            })()
         )}

         <MenuItemForm
            open={createOpen}
            loading={creating}
            error={formError}
            initialValues={initialValues ?? undefined}
            viewMode={isViewMode}
            onCancel={() => {
               setCreateOpen(false);
               setIsViewMode(false);
               setInitialValues(null);
               setEditingItemId(null);
            }}
            onSubmit={async (vals: MenuItemFormValues) => {
               setFormError(null);
               setCreating(true);
               try {
                  const itemData = {
                     name: vals.name.trim(),
                     description: vals.description || undefined,
                     price: Number(vals.price),
                     categoryId: vals.categoryId,
                     available: vals.available,
                     preparationTime: vals.preparationTime ? Number(vals.preparationTime) : undefined,
                     image: vals.image || undefined,
                     isBase: vals.isBase,
                     isProteina: vals.isProteina,
                     isAcompanhamento: vals.isAcompanhamento,
                     isBebida: vals.isBebida,
                  };

                  // Use the editingItemId to reliably determine if we're editing or creating
                  if (editingItemId) {
                     // Verify the item still exists (in case it was deleted by another user)
                     const existingItem = items.find(item => item.id === editingItemId);

                     if (existingItem) {
                        await dispatch(updateMenuItemThunk({ id: editingItemId, item: itemData }));
                        setSnack({ open: true, message: "Item atualizado com sucesso", severity: "success" });
                     } else {
                        // Item was deleted, show error and refresh
                        setFormError("Item não encontrado. Pode ter sido removido por outro usuário.");
                        await dispatch(fetchMenuItems());
                        return;
                     }
                  } else {
                     await dispatch(createMenuItemThunk(itemData));
                     setSnack({ open: true, message: "Item criado com sucesso", severity: "success" });
                  }

                  setCreateOpen(false);
                  setInitialValues(null);
                  setEditingItemId(null);
               } catch (e: any) {
                  setFormError(e?.response?.data?.message || e.message || "Erro ao salvar item");
               } finally {
                  setCreating(false);
               }
            }}
         />

         <Snackbar
            open={snack.open}
            autoHideDuration={3000}
            onClose={() => setSnack((s) => ({ ...s, open: false }))}
            anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
         >
            <Alert severity={snack.severity} variant="filled" onClose={() => setSnack((s) => ({ ...s, open: false }))}>
               {snack.message}
            </Alert>
         </Snackbar>

         {/* Cart Components - Only show for receptionists */}
         {userRole === "RECEPCIONISTA" && (
            <>
               <CartButton />
               <CartDrawer />
            </>
         )}
      </Box>
   );
};

export default MenuPage;