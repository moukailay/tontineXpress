// import { ChevronDown, Home, PiggyBank, Building2, Users, Calendar, BarChart } from 'lucide-react';
// import { useState } from 'react';
// import { CSSTransition } from 'react-transition-group';


// interface MenuItem {
//   id: string;
//   label: string;
//   icon: JSX.Element;
//   subItems: {
//     id: string;
//     label: string;
//     icon: JSX.Element;
//     sections: {
//       id: string;
//       label: string;
//       description?: string;
//     }[];
//   }[];
// }

// const menuItems: MenuItem[] = [
//   {
//     id: 'standard',
//     label: 'Tontines Standard',
//     icon: <Home className="h-5 w-5" />,
//     subItems: [
//       {
//         id: 'groups',
//         label: 'Groupes',
//         icon: <Users className="h-5 w-5" />,
//         sections: [
//           {
//             id: 'list-groups',
//             label: 'Liste des groupes',
//             description: 'Voir tous les groupes actifs'
//           },
//           {
//             id: 'create-group',
//             label: 'Créer un groupe',
//             description: 'Configurer un nouveau groupe de tontine'
//           }
//         ]
//       },
//       {
//         id: 'contributions',
//         label: 'Cotisations',
//         icon: <PiggyBank className="h-5 w-5" />,
//         sections: [
//           {
//             id: 'contribution-table',
//             label: 'Tableau des cotisations',
//             description: 'Gérer les cotisations des membres'
//           },
//           {
//             id: 'contribution-settings',
//             label: 'cotiser',
//             description: 'Configurer les cotisations'
//           },
//           {
//             id: 'contribution-history',
//             label: 'Historique',
//             description: 'Voir l\'historique des paiements'
//           }
//         ]
//       },
//       {
//         id: 'draws',
//         label: 'Tirages',
//         icon: <Calendar className="h-5 w-5" />,
//         sections: [
//           {
//             id: 'beneficiaries',
//             label: 'Liste des bénéficiaires',
//             description: 'Voir l\'ordre des bénéficiaires'
//           },
//           {
//             id: 'plan-draw',
//             label: 'Planifier un tirage',
//             description: 'Créer un calendrier des tirages'
//           },
//           {
//             id: 'execute-draw',
//             label: 'Effectuer un tirage',
//             description: 'Lancer un tirage manuel ou automatique'
//           }
//         ]
//       },
//       {
//         id: 'reports',
//         label: 'Rapports',
//         icon: <BarChart className="h-5 w-5" />,
//         sections: [
//           {
//             id: 'financial-stats',
//             label: 'Statistiques financières',
//             description: 'Voir les analyses et graphiques'
//           },
//           {
//             id: 'downloadable-reports',
//             label: 'Rapports téléchargeables',
//             description: 'Exporter les relevés et rapports'
//           },
//           {
//             id: 'transaction-view',
//             label: 'Visualisation des transactions',
//             description: 'Suivi détaillé des mouvements'
//           }
//         ]
//       }
//     ]
//   },
//   {
//     id: 'investment',
//     label: "Tontines d'investissement",
//     icon: <PiggyBank className="h-5 w-5" />,
//     subItems: [
//       {
//         id: 'investment-groups',
//         label: 'Groupes',
//         icon: <Users className="h-5 w-5" />,
//         sections: [
//           {
//             id: 'list-investment-groups',
//             label: 'Liste des groupes',
//             description: 'Voir tous les groupes d\'investissement'
//           },
//           {
//             id: 'create-investment-group',
//             label: 'Créer un groupe',
//             description: 'Configurer un nouveau groupe d\'investissement'
//           }
//         ]
//       },
//       {
//         id: 'investment-management',
//         label: 'Gestion',
//         icon: <BarChart className="h-5 w-5" />,
//         sections: [
//           {
//             id: 'portfolio',
//             label: 'Portefeuille',
//             description: 'Gérer les investissements'
//           },
//           {
//             id: 'performance',
//             label: 'Performance',
//             description: 'Suivre les rendements'
//           }
//         ]
//       }
//     ]
//   },
//   {
//     id: 'real-estate',
//     label: 'Tontines Immobilières',
//     icon: <Building2 className="h-5 w-5" />,
//     subItems: [
//       {
//         id: 'real-estate-groups',
//         label: 'Groupes',
//         icon: <Users className="h-5 w-5" />,
//         sections: [
//           {
//             id: 'list-real-estate-groups',
//             label: 'Liste des groupes',
//             description: 'Voir tous les groupes immobiliers'
//           },
//           {
//             id: 'create-real-estate-group',
//             label: 'Créer un groupe',
//             description: 'Configurer un nouveau groupe immobilier'
//           }
//         ]
//       },
//       {
//         id: 'property-management',
//         label: 'Gestion Immobilière',
//         icon: <Building2 className="h-5 w-5" />,
//         sections: [
//           {
//             id: 'properties',
//             label: 'Propriétés',
//             description: 'Gérer les biens immobiliers'
//           },
//           {
//             id: 'transactions',
//             label: 'Transactions',
//             description: 'Suivre les transactions immobilières'
//           }
//         ]
//       }
//     ]
//   }
// ];

// interface SidebarProps {
//   isOpen: boolean;
//   onClose: () => void;
//   onListGroupsClick: () => void;
//   onCreateGroupClick: () => void;
// }

// /**
//  * Composant Sidebar - Barre latérale de navigation du tableau de bord
//  * 
//  * @param {boolean} isOpen - Contrôle l'affichage de la sidebar (visible/cachée)
//  * @param {function} onClose - Fonction appelée pour fermer la sidebar
//  * 
//  * Le composant utilise deux états :
//  * - expandedItems : Tableau des IDs des éléments principaux du menu qui sont développés
//  * - expandedSubItems : Tableau des IDs des sous-éléments qui sont développés
//  * 
//  * Ces états permettent de gérer l'expansion/réduction des différentes sections
//  * du menu de navigation de manière indépendante.
//  */
// export default function Sidebar({ isOpen, onClose, onListGroupsClick, onCreateGroupClick }: SidebarProps) {
//   const [expandedItems, setExpandedItems] = useState<string[]>([]);
//   const [expandedSubItems, setExpandedSubItems] = useState<string[]>([]);
  

//   const toggleItem = (itemId: string) => {
//     setExpandedItems(prev =>
//       prev.includes(itemId)
//         ? prev.filter(id => id !== itemId)
//         : [...prev, itemId]
//     );
//   };

//   const toggleSubItem = (subItemId: string) => {
//     setExpandedSubItems(prev =>
//       prev.includes(subItemId)
//         ? prev.filter(id => id !== subItemId)
//         : [...prev, subItemId]
//     );
//   };


//   return (
//     <>
//       {/* Overlay for mobile */}
//       {isOpen && (
//         <div
//           className="fixed inset-0 z-20 bg-gray-600 bg-opacity-75 transition-opacity md:hidden"
//           onClick={onClose}
//         />
//       )}

//       {/* Sidebar */}
//       <div
//         className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-white transition duration-300 ease-in-out md:relative md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
//           }`}
//       >
//         <div className="h-full flex flex-col bg-white border-r border-gray-200">
//           <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
//             <div className="flex-1 px-3 space-y-1">
//               <div className="space-y-2">
//                 {menuItems.map((item) => (
//                   <div key={item.id} className="space-y-1">
//                     <button
//                       onClick={() => toggleItem(item.id)}
//                       className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md ${expandedItems.includes(item.id)
//                           ? 'bg-indigo-50 text-indigo-600'
//                           : 'text-gray-600 hover:bg-gray-50'
//                         }`}
//                     >
//                       <div className="flex items-center">
//                         {item.icon}
//                         <span className="ml-3">{item.label}</span>
//                       </div>
//                       <ChevronDown
//                         className={`h-4 w-4 transform transition-transform ${expandedItems.includes(item.id) ? 'rotate-180' : ''
//                           }`}
//                       />
//                     </button>

//                     <CSSTransition
//                       in={expandedItems.includes(item.id)}
//                       timeout={300}
//                       classNames="menu"
//                       unmountOnExit
//                     >
//                       <div className="space-y-1 pl-4">
//                         {item.subItems.map((subItem) => (
//                           <div key={subItem.id} className="space-y-1">
//                             <button
//                               onClick={() => toggleSubItem(subItem.id)}
//                               className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md ${expandedSubItems.includes(subItem.id)
//                                   ? 'bg-gray-50 text-indigo-600'
//                                   : 'text-gray-600 hover:bg-gray-50'
//                                 }`}
//                             >
//                               <div className="flex items-center">
//                                 {subItem.icon}
//                                 <span className="ml-3">{subItem.label}</span>
//                               </div>
//                               <ChevronDown
//                                 className={`h-4 w-4 transform transition-transform ${expandedSubItems.includes(subItem.id) ? 'rotate-180' : ''
//                                   }`}
//                               />
//                             </button>

//                             <CSSTransition
//                               in={expandedSubItems.includes(subItem.id)}
//                               timeout={300}
//                               classNames="menu"
//                               unmountOnExit
//                             >
//                               <div className="pl-8 space-y-1">
//                                 {subItem.sections.map((section) => (
//                                   <button
//                                     key={section.id}
//                                     onClick={
//                                       section.id === 'list-groups'
//                                         ? onListGroupsClick
//                                         : onCreateGroupClick
//                                     }
//                                     className="group w-full flex items-center px-3 py-2 text-sm text-gray-600 rounded-md hover:bg-gray-50 hover:text-gray-900"
//                                   >
//                                     <span>{section.label}</span>
//                                     {section.description && (
//                                       <span className="hidden group-hover:block absolute left-full ml-2 px-2 py-1 text-xs text-white bg-gray-800 rounded">
//                                         {section.description}
//                                       </span>
//                                     )}
//                                   </button>
//                                 ))}
//                               </div>
//                             </CSSTransition>
//                           </div>
//                         ))}
//                       </div>
//                     </CSSTransition>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }

import { ChevronDown, Home, PiggyBank, Building2, Users, Calendar, BarChart } from 'lucide-react';
import { useState } from 'react';
import { CSSTransition } from 'react-transition-group';

interface MenuItem {
  id: string;
  label: string;
  icon: JSX.Element;
  subItems: {
    id: string;
    label: string;
    icon: JSX.Element;
    sections: {
      id: string;
      label: string;
      description?: string;
    }[];
  }[];
}

const menuItems: MenuItem[] = [
  {
    id: 'standard',
    label: 'Tontines Standard',
    icon: <Home className="h-5 w-5" />,
    subItems: [
      {
        id: 'groups',
        label: 'Groupes',
        icon: <Users className="h-5 w-5" />,
        sections: [
          {
            id: 'list-groups',
            label: 'Liste des groupes',
            description: 'Voir tous les groupes actifs'
          },
          {
            id: 'create-group',
            label: 'Créer un groupe',
            description: 'Configurer un nouveau groupe de tontine'
          }
        ]
      },
      {
        id: 'contributions',
        label: 'Cotisations',
        icon: <PiggyBank className="h-5 w-5" />,
        sections: [
          {
            id: 'contribution-table',
            label: 'Tableau des cotisations',
            description: 'Gérer les cotisations des membres'
          },
          {
            id: 'contribution-settings',
            label: 'cotiser',
            description: 'Configurer les cotisations'
          },
          {
            id: 'contribution-history',
            label: 'Historique',
            description: 'Voir l\'historique des paiements'
          }
        ]
      },
      {
        id: 'draws',
        label: 'Tirages',
        icon: <Calendar className="h-5 w-5" />,
        sections: [
          {
            id: 'beneficiaries',
            label: 'Liste des bénéficiaires',
            description: 'Voir l\'ordre des bénéficiaires'
          },
          {
            id: 'plan-draw',
            label: 'Planifier un tirage',
            description: 'Créer un calendrier des tirages'
          },
          {
            id: 'execute-draw',
            label: 'Effectuer un tirage',
            description: 'Lancer un tirage manuel ou automatique'
          }
        ]
      },
      {
        id: 'reports',
        label: 'Rapports',
        icon: <BarChart className="h-5 w-5" />,
        sections: [
          {
            id: 'financial-stats',
            label: 'Statistiques financières',
            description: 'Voir les analyses et graphiques'
          },
          {
            id: 'downloadable-reports',
            label: 'Rapports téléchargeables',
            description: 'Exporter les relevés et rapports'
          },
          {
            id: 'transaction-view',
            label: 'Visualisation des transactions',
            description: 'Suivi détaillé des mouvements'
          }
        ]
      }
    ]
  },
  {
    id: 'investment',
    label: "Tontines d'investissement",
    icon: <PiggyBank className="h-5 w-5" />,
    subItems: [
      {
        id: 'investment-groups',
        label: 'Groupes',
        icon: <Users className="h-5 w-5" />,
        sections: [
          {
            id: 'list-investment-groups',
            label: 'Liste des groupes',
            description: 'Voir tous les groupes d\'investissement'
          },
          {
            id: 'create-investment-group',
            label: 'Créer un groupe',
            description: 'Configurer un nouveau groupe d\'investissement'
          }
        ]
      },
      {
        id: 'investment-management',
        label: 'Gestion',
        icon: <BarChart className="h-5 w-5" />,
        sections: [
          {
            id: 'portfolio',
            label: 'Portefeuille',
            description: 'Gérer les investissements'
          },
          {
            id: 'performance',
            label: 'Performance',
            description: 'Suivre les rendements'
          }
        ]
      }
    ]
  },
  {
    id: 'real-estate',
    label: 'Tontines Immobilières',
    icon: <Building2 className="h-5 w-5" />,
    subItems: [
      {
        id: 'real-estate-groups',
        label: 'Groupes',
        icon: <Users className="h-5 w-5" />,
        sections: [
          {
            id: 'list-real-estate-groups',
            label: 'Liste des groupes',
            description: 'Voir tous les groupes immobiliers'
          },
          {
            id: 'create-real-estate-group',
            label: 'Créer un groupe',
            description: 'Configurer un nouveau groupe immobilier'
          }
        ]
      },
      {
        id: 'property-management',
        label: 'Gestion Immobilière',
        icon: <Building2 className="h-5 w-5" />,
        sections: [
          {
            id: 'properties',
            label: 'Propriétés',
            description: 'Gérer les biens immobiliers'
          },
          {
            id: 'transactions',
            label: 'Transactions',
            description: 'Suivre les transactions immobilières'
          }
        ]
      }
    ]
  }
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onListGroupsClick: () => void;
  onCreateGroupClick: () => void;
}

/**
 * Composant Sidebar - Barre latérale de navigation du tableau de bord
 */
export default function Sidebar({ isOpen, onClose, onListGroupsClick, onCreateGroupClick }: SidebarProps) {
  /**
   * 1) On récupère tous les IDs d'items et de sous-items dès le départ.
   *    Ainsi, on peut initialiser l'état pour qu'ils soient tous "ouverts" par défaut.
   */
  const allItemIds = menuItems.map((item) => item.id);
  const allSubItemIds = menuItems.flatMap((item) => item.subItems.map((sub) => sub.id));

  /**
   * 2) On initialise expandedItems et expandedSubItems avec ces listes d'IDs.
   *    Résultat : toutes les sections sont déployées dès le chargement.
   */
  const [expandedItems, setExpandedItems] = useState<string[]>(allItemIds);
  const [expandedSubItems, setExpandedSubItems] = useState<string[]>(allSubItemIds);

  // Fonctions pour plier/déplier un item
  const toggleItem = (itemId: string) => {
    setExpandedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const toggleSubItem = (subItemId: string) => {
    setExpandedSubItems(prev =>
      prev.includes(subItemId)
        ? prev.filter(id => id !== subItemId)
        : [...prev, subItemId]
    );
  };

  return (
    <>
      {/* Overlay pour mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-gray-600 bg-opacity-75 transition-opacity md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-white transition duration-300 ease-in-out md:relative md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col bg-white border-r border-gray-200">
          <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
            <div className="flex-1 px-3 space-y-1">
              <div className="space-y-2">
                {menuItems.map((item) => (
                  <div key={item.id} className="space-y-1">
                    <button
                      onClick={() => toggleItem(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md ${
                        expandedItems.includes(item.id)
                          ? 'bg-indigo-50 text-indigo-600'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center">
                        {item.icon}
                        <span className="ml-3">{item.label}</span>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 transform transition-transform ${
                          expandedItems.includes(item.id) ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <CSSTransition
                      in={expandedItems.includes(item.id)}
                      timeout={300}
                      classNames="menu"
                      unmountOnExit
                    >
                      <div className="space-y-1 pl-4">
                        {item.subItems.map((subItem) => (
                          <div key={subItem.id} className="space-y-1">
                            <button
                              onClick={() => toggleSubItem(subItem.id)}
                              className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-md ${
                                expandedSubItems.includes(subItem.id)
                                  ? 'bg-gray-50 text-indigo-600'
                                  : 'text-gray-600 hover:bg-gray-50'
                              }`}
                            >
                              <div className="flex items-center">
                                {subItem.icon}
                                <span className="ml-3">{subItem.label}</span>
                              </div>
                              <ChevronDown
                                className={`h-4 w-4 transform transition-transform ${
                                  expandedSubItems.includes(subItem.id) ? 'rotate-180' : ''
                                }`}
                              />
                            </button>

                            <CSSTransition
                              in={expandedSubItems.includes(subItem.id)}
                              timeout={300}
                              classNames="menu"
                              unmountOnExit
                            >
                              <div className="pl-8 space-y-1">
                                {subItem.sections.map((section) => (
                                  <button
                                    key={section.id}
                                    onClick={
                                      section.id === 'list-groups'
                                        ? onListGroupsClick
                                        : onCreateGroupClick
                                    }
                                    className="group w-full flex items-center px-3 py-2 text-sm text-gray-600 rounded-md hover:bg-gray-50 hover:text-gray-900"
                                  >
                                    <span>{section.label}</span>
                                    {section.description && (
                                      <span className="hidden group-hover:block absolute left-full ml-2 px-2 py-1 text-xs text-white bg-gray-800 rounded">
                                        {section.description}
                                      </span>
                                    )}
                                  </button>
                                ))}
                              </div>
                            </CSSTransition>
                          </div>
                        ))}
                      </div>
                    </CSSTransition>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
