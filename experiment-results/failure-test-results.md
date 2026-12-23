# Node Scheduling Restriction Experiment

Date: 25 November 2026

## Environment
- Kubernetes: kind v1.37.0
- Nodes: 1 control-plane, 2 workers
- Storage: OpenEBS Local PV Hostpath
- PVC: storage-test-pvc
- Hosting node: storage-lab-worker2

## Procedure
1. Identified the worker hosting the persistent volume.
2. Cordoned storage-lab-worker2.
3. Created a probe pod using the same PVC.
4. Observed the pod scheduling status and events.
5. Verified the original data using SHA-256.
6. Uncordoned the worker and removed the probe pod.

## Observations
- Probe pod remained Pending.
- Scheduler reported a PersistentVolume node affinity mismatch.
- The local volume could not be scheduled on another worker.
- Original workload remained Running.
- Original data checksum remained unchanged.

## Integrity Verification
Expected SHA-256:
c211ede60cb6fcc0bf4d2f1e6eebe15f3e5df2eb5821bcf6ba00838ffed1f7d8

Observed SHA-256:
c211ede60cb6fcc0bf4d2f1e6eebe15f3e5df2eb5821bcf6ba00838ffed1f7d8

Result: PASS - no data corruption detected.

## Recovery
- Worker successfully uncordoned.
- Temporary probe pod deleted.
- All three Kubernetes nodes Ready.
- Original storage pods Running.

## Limitation
This experiment tested a Kubernetes scheduling restriction,
not an independent physical node failure. The kind workers
share one underlying WSL2/Docker host. The storage uses
OpenEBS Local PV Hostpath and is not replicated.
