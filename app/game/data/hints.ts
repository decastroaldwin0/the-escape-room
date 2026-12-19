export const hintsByObjective: Record<string, readonly string[]> = {
  "find-screwdriver": [
    "Look around the work area and the floor for something useful.",
    "A tool has been left near the desk.",
    "Collect the Screwdriver beside the work desk.",
  ],
  "open-ventilation": [
    "The vent cover is secured with screws.",
    "A tool in the room can loosen the cover.",
    "Select the Screwdriver, then inspect the Ventilation Panel.",
  ],
  "find-key": [
    "The open vent revealed a small hidden space.",
    "Look inside the compartment behind the panel.",
    "Collect the Small Metal Key from the Hidden Compartment.",
  ],
  "unlock-cabinet": [
    "The storage locker has a small keyhole.",
    "The key from the vent should fit a container in this room.",
    "Select the Small Metal Key, then inspect the Storage Locker.",
  ],
  "find-keycard": [
    "The open cabinet still holds something useful.",
    "Look at the contents of the unlocked locker.",
    "Collect the Security Keycard from the cabinet.",
  ],
  "open-awakening-exit": [
    "The reinforced door uses a credential reader.",
    "The cabinet contained a facility access card.",
    "Select the Security Keycard and interact with the Reinforced Exit.",
  ],
  "solve-security-terminal": [
    "The surveillance records contain the access digits.",
    "Arrange the records by time, earliest to latest.",
    "Read the digits in timestamp order: 4, 2, 6, 1.",
  ],
  "open-security-exit": [
    "The laboratory route is controlled from this room.",
    "The terminal has recovered the required access information.",
    "Interact with the Laboratory Access Door.",
  ],
  "find-fuse": [
    "The workbench may have spare electrical parts.",
    "Look among the tools for a replacement fuse.",
    "Collect the Electrical Fuse from the workbench.",
  ],
  "install-fuse": [
    "The switchboard has an empty fuse socket.",
    "The spare fuse belongs in the electrical control panel.",
    "Select the Electrical Fuse, then inspect the Switchboard.",
  ],
  "restore-power": [
    "The security terminal revealed a four-step reset sequence.",
    "Follow the sequence in the maintenance record, not the switch numbers in order.",
    "Activate switches 3, 1, 4, then 2.",
  ],
  "open-power-exit": [
    "The emergency system needs the facility's power restored.",
    "The switchboard now has power.",
    "Interact with the Emergency Exit.",
  ],
  "solve-final-access": [
    "The final panel requires the facility access card.",
    "The security record says to reverse the power reset sequence.",
    "Enter the reversed sequence: 2, 4, 1, 3.",
  ],
  "open-bulkhead": [
    "The panel has released the emergency bulkhead lock.",
    "The heavy door can now be opened.",
    "Interact with the Emergency Bulkhead to escape.",
  ],
};
