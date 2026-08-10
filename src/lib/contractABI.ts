// TrustLock Smart Contract ABI definitions for ethers.js v6 ready integration

export const CONTRACT_ADDRESSES = {
  SEPOLIA: {
    FACTORY: '0x71C4A51f28bB020436d40c6A4C2E4aF7E8159E42',
    SAFE_RENT_IMPL: '0x82A1B7e93bC920141aB21bC751a44eB10C058911',
    DELIVERY_IMPL: '0x93F291C28e71629d891A4526B2b311738c64C2E9',
    FREELANCE_IMPL: '0x51E28a1c97B94101eC53112A346C89d8161726a4',
  },
  MAINNET: {
    FACTORY: '0x3918aFe729B04018A6209bB2c219D3f7B49e0111',
  }
};

export const TRUSTLOCK_FACTORY_ABI = [
  'function createSafeRentEscrow(string itemName, address owner, uint256 rentalFee, uint256 securityDeposit, uint256 durationDays) external returns (address)',
  'function createVerifiedDeliveryEscrow(string productName, address seller, uint256 amount, string deliveryAddress) external returns (address)',
  'function createFreelanceEscrow(string projectTitle, address freelancer, string[] milestoneTitles, uint256[] milestoneAmounts) external returns (address)',
  'event EscrowCreated(address indexed escrowAddress, string indexed agreementType, address indexed creator, uint256 totalAmount)'
];

export const SAFE_RENT_ESCROW_ABI = [
  'function depositSecurityAndFee() external payable',
  'function confirmPickup(string pickupProofIpfs) external',
  'function confirmReturn(string returnProofIpfs) external',
  'function raiseDispute(string reason, uint256 requestedClaimAmount) external',
  'function resolveDispute(uint256 ownerAmount, uint256 renterAmount) external',
  'function getAgreementStatus() external view returns (uint8, uint256, uint256, address, address)',
  'event FundsLocked(address indexed renter, uint256 amount)',
  'event ItemPickedUp(uint256 timestamp)',
  'event ItemReturned(uint256 timestamp)',
  'event DisputeRaised(address indexed initiator, string reason)',
  'event FundsReleased(address indexed recipient, uint256 amount)'
];

export const VERIFIED_DELIVERY_ESCROW_ABI = [
  'function lockFunds() external payable',
  'function verifyDelivery(bytes32 qrHashSignature) external',
  'function confirmReceipt() external',
  'function raiseDispute(string reason) external',
  'event FundsLocked(address indexed buyer, uint256 amount)',
  'event DeliveryConfirmed(uint256 timestamp)',
  'event EscrowSettled(address indexed seller, uint256 amount)'
];

export const FREELANCE_ESCROW_ABI = [
  'function depositTotalFunds() external payable',
  'function submitMilestone(uint256 milestoneId, string proofUrl) external',
  'function approveMilestone(uint256 milestoneId) external',
  'function releaseMilestonePayment(uint256 milestoneId) external',
  'function raiseDispute(uint256 milestoneId, string reason) external',
  'event MilestoneSubmitted(uint256 indexed milestoneId, string proofUrl)',
  'event MilestoneApproved(uint256 indexed milestoneId)',
  'event MilestonePaymentReleased(uint256 indexed milestoneId, uint256 amount)'
];
