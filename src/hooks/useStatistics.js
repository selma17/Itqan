// Statistiques de l'utilisateur affichées dans les réglages.
// La logique de calcul n'est pas encore branchée : le hook fournit la forme finale des données
// (valeurs vides) pour que l'interface soit prête à les recevoir.
//
// {
//   average:   moyenne des scores en %, ou null s'il n'y a encore aucun test
//   tests:     nombre de tests passés
//   streak:    jours consécutifs d'activité
//   strongest: { name, percentage } | null — sourate la mieux réussie
//   weakest:   { name, percentage } | null — sourate à revoir
// }
const EMPTY_STATISTICS = {
  average: null,
  tests: 0,
  streak: 0,
  strongest: null,
  weakest: null,
};

const useStatistics = () => EMPTY_STATISTICS;

export default useStatistics;
