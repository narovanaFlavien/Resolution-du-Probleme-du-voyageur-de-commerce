import Input from "../Components/Formulaire/Input";
import Boutton from "../Components/Formulaire/Boutton";
import { useState } from "react";

function Colonne_1({  }) {

  const [nbVille, setNbVille] = useState(0);
  const [afficherModal, setAfficherModal] = useState(false)

  function ouvrirModal(){
    setAfficherModal(true)
  }

  return (
    <>
      <div className={"m-5"}>
        <h1 className={"text-2xl font-medium"}>
          Problème du voyageur de commerce
        </h1>
        <Input
          type="number"
          className="mb-3 w-sm"
          label={"Nombre de ville"}
          value={nbVille}
          onChange={setNbVille}
        />
        <Boutton label={"Remplir les valeurs"} color="blue" onClick={ouvrirModal} />
        {afficherModal && <ModalMatriceValeur nbVille={nbVille} onClose={setAfficherModal} />}
      </div>
    </>
  );
}

function ModalMatriceValeur({onClose, nbVille}) {

    function fermerModal(){
        onClose(false)
    }

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex min-h-screen items-center justify-center p-4">
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black opacity-50 transition-opacity"
            onClick={fermerModal}
          />

          {/* Modal */}
          <div className="relative bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            sds
          </div>
        </div>
      </div>
    </>
  );
}

export default Colonne_1;
