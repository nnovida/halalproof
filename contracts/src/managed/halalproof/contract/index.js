import * as __compactRuntime from '@midnight-ntwrk/compact-runtime';
__compactRuntime.checkRuntimeVersion('0.21.0');

export var AttestationStatus;
(function (AttestationStatus) {
  AttestationStatus[AttestationStatus['NONE'] = 0] = 'NONE';
  AttestationStatus[AttestationStatus['CERTIFIED'] = 1] = 'CERTIFIED';
  AttestationStatus[AttestationStatus['REVOKED'] = 2] = 'REVOKED';
})(AttestationStatus || (AttestationStatus = {}));

const _descriptor_0 = new __compactRuntime.CompactTypeBytes(32);

const _descriptor_1 = new __compactRuntime.CompactTypeEnum(2, 1);

const _descriptor_2 = new __compactRuntime.CompactTypeUnsignedInteger(18446744073709551615n, 8);

class _ProductRecord_0 {
  alignment() {
    return _descriptor_0.alignment().concat(_descriptor_0.alignment().concat(_descriptor_0.alignment().concat(_descriptor_0.alignment().concat(_descriptor_1.alignment().concat(_descriptor_2.alignment())))));
  }
  fromValue(value_0) {
    return {
      manifestRoot: _descriptor_0.fromValue(value_0),
      manifestCommitment: _descriptor_0.fromValue(value_0),
      auditor: _descriptor_0.fromValue(value_0),
      manufacturer: _descriptor_0.fromValue(value_0),
      status: _descriptor_1.fromValue(value_0),
      expiresAt: _descriptor_2.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_0.toValue(value_0.manifestRoot).concat(_descriptor_0.toValue(value_0.manifestCommitment).concat(_descriptor_0.toValue(value_0.auditor).concat(_descriptor_0.toValue(value_0.manufacturer).concat(_descriptor_1.toValue(value_0.status).concat(_descriptor_2.toValue(value_0.expiresAt))))));
  }
}

const _descriptor_3 = new _ProductRecord_0();

const _descriptor_4 = __compactRuntime.CompactTypeBoolean;

const _descriptor_5 = new __compactRuntime.CompactTypeUnsignedInteger(65535n, 2);

class _tuple_0 {
  alignment() {
    return _descriptor_4.alignment().concat(_descriptor_2.alignment());
  }
  fromValue(value_0) {
    return [
      _descriptor_4.fromValue(value_0),
      _descriptor_2.fromValue(value_0)
    ]
  }
  toValue(value_0) {
    return _descriptor_4.toValue(value_0[0]).concat(_descriptor_2.toValue(value_0[1]));
  }
}

const _descriptor_6 = new _tuple_0();

const _descriptor_7 = new __compactRuntime.CompactTypeVector(8, _descriptor_0);

const _descriptor_8 = new __compactRuntime.CompactTypeVector(8, _descriptor_4);

const _descriptor_9 = new __compactRuntime.CompactTypeVector(5, _descriptor_0);

const _descriptor_10 = new __compactRuntime.CompactTypeVector(3, _descriptor_0);

const _descriptor_11 = new __compactRuntime.CompactTypeVector(4, _descriptor_0);

const _descriptor_12 = new __compactRuntime.CompactTypeVector(2, _descriptor_0);

class _Either_0 {
  alignment() {
    return _descriptor_4.alignment().concat(_descriptor_0.alignment().concat(_descriptor_0.alignment()));
  }
  fromValue(value_0) {
    return {
      is_left: _descriptor_4.fromValue(value_0),
      left: _descriptor_0.fromValue(value_0),
      right: _descriptor_0.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_4.toValue(value_0.is_left).concat(_descriptor_0.toValue(value_0.left).concat(_descriptor_0.toValue(value_0.right)));
  }
}

const _descriptor_13 = new _Either_0();

const _descriptor_14 = new __compactRuntime.CompactTypeUnsignedInteger(340282366920938463463374607431768211455n, 16);

class _ContractAddress_0 {
  alignment() {
    return _descriptor_0.alignment();
  }
  fromValue(value_0) {
    return {
      bytes: _descriptor_0.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_0.toValue(value_0.bytes);
  }
}

const _descriptor_15 = new _ContractAddress_0();

class _UserAddress_0 {
  alignment() {
    return _descriptor_0.alignment();
  }
  fromValue(value_0) {
    return {
      bytes: _descriptor_0.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_0.toValue(value_0.bytes);
  }
}

const _descriptor_16 = new _UserAddress_0();

class _Either_1 {
  alignment() {
    return _descriptor_4.alignment().concat(_descriptor_15.alignment().concat(_descriptor_16.alignment()));
  }
  fromValue(value_0) {
    return {
      is_left: _descriptor_4.fromValue(value_0),
      left: _descriptor_15.fromValue(value_0),
      right: _descriptor_16.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_4.toValue(value_0.is_left).concat(_descriptor_15.toValue(value_0.left).concat(_descriptor_16.toValue(value_0.right)));
  }
}

const _descriptor_17 = new _Either_1();

class _Maybe_0 {
  alignment() {
    return _descriptor_4.alignment().concat(_descriptor_17.alignment());
  }
  fromValue(value_0) {
    return {
      is_some: _descriptor_4.fromValue(value_0),
      value: _descriptor_17.fromValue(value_0)
    }
  }
  toValue(value_0) {
    return _descriptor_4.toValue(value_0.is_some).concat(_descriptor_17.toValue(value_0.value));
  }
}

const _descriptor_18 = new _Maybe_0();

const _descriptor_19 = new __compactRuntime.CompactTypeUnsignedInteger(255n, 1);

const _descriptor_20 = new __compactRuntime.CompactTypeUnsignedInteger(4294967295n, 4);

export class Contract {
  witnesses;
  constructor(...args_0) {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`Contract constructor: expected 1 argument, received ${args_0.length}`);
    }
    const witnesses_0 = args_0[0];
    if (typeof(witnesses_0) !== 'object') {
      throw new __compactRuntime.CompactError('first (witnesses) argument to Contract constructor is not an object');
    }
    if (typeof(witnesses_0.localSecretKey) !== 'function') {
      throw new __compactRuntime.CompactError('first (witnesses) argument to Contract constructor does not contain a function-valued field named localSecretKey');
    }
    if (typeof(witnesses_0.manifestDigest) !== 'function') {
      throw new __compactRuntime.CompactError('first (witnesses) argument to Contract constructor does not contain a function-valued field named manifestDigest');
    }
    if (typeof(witnesses_0.manifestSalt) !== 'function') {
      throw new __compactRuntime.CompactError('first (witnesses) argument to Contract constructor does not contain a function-valued field named manifestSalt');
    }
    if (typeof(witnesses_0.manifestSiblings) !== 'function') {
      throw new __compactRuntime.CompactError('first (witnesses) argument to Contract constructor does not contain a function-valued field named manifestSiblings');
    }
    if (typeof(witnesses_0.manifestBits) !== 'function') {
      throw new __compactRuntime.CompactError('first (witnesses) argument to Contract constructor does not contain a function-valued field named manifestBits');
    }
    if (typeof(witnesses_0.supplierApproved) !== 'function') {
      throw new __compactRuntime.CompactError('first (witnesses) argument to Contract constructor does not contain a function-valued field named supplierApproved');
    }
    this.witnesses = witnesses_0;
    this.circuits = {
      async deriveKey(context, ...args_1) {
        return { result: pureCircuits.deriveKey(...args_1), context };
      },
      async manifestLeaf(context, ...args_1) {
        return { result: pureCircuits.manifestLeaf(...args_1), context };
      },
      async supplierLeaf(context, ...args_1) {
        return { result: pureCircuits.supplierLeaf(...args_1), context };
      },
      async nodeHash(context, ...args_1) {
        return { result: pureCircuits.nodeHash(...args_1), context };
      },
      async manifestCommitment(context, ...args_1) {
        return { result: pureCircuits.manifestCommitment(...args_1), context };
      },
      async answerKey(context, ...args_1) {
        return { result: pureCircuits.answerKey(...args_1), context };
      },
      async supplierSaltOf(context, ...args_1) {
        return { result: pureCircuits.supplierSaltOf(...args_1), context };
      },
      async supplierKey(context, ...args_1) {
        return { result: pureCircuits.supplierKey(...args_1), context };
      },
      async supplierBlinding(context, ...args_1) {
        return { result: pureCircuits.supplierBlinding(...args_1), context };
      },
      commitSupplier: async (...args_1) => {
        if (args_1.length !== 4) {
          throw new __compactRuntime.CompactError(`commitSupplier: expected 4 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const productId_0 = args_1[1];
        const supplierId_0 = args_1[2];
        const approved_0 = args_1[3];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('commitSupplier',
                                     'argument 1 (as invoked from Typescript)',
                                     'halalproof.compact line 145 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(productId_0.buffer instanceof ArrayBuffer && productId_0.BYTES_PER_ELEMENT === 1 && productId_0.length === 32)) {
          __compactRuntime.typeError('commitSupplier',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'halalproof.compact line 145 char 1',
                                     'Bytes<32>',
                                     productId_0)
        }
        if (!(supplierId_0.buffer instanceof ArrayBuffer && supplierId_0.BYTES_PER_ELEMENT === 1 && supplierId_0.length === 32)) {
          __compactRuntime.typeError('commitSupplier',
                                     'argument 2 (argument 3 as invoked from Typescript)',
                                     'halalproof.compact line 145 char 1',
                                     'Bytes<32>',
                                     supplierId_0)
        }
        if (!(typeof(approved_0) === 'boolean')) {
          __compactRuntime.typeError('commitSupplier',
                                     'argument 3 (argument 4 as invoked from Typescript)',
                                     'halalproof.compact line 145 char 1',
                                     'Boolean',
                                     approved_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_0.toValue(productId_0).concat(_descriptor_0.toValue(supplierId_0).concat(_descriptor_4.toValue(approved_0))),
            alignment: _descriptor_0.alignment().concat(_descriptor_0.alignment().concat(_descriptor_4.alignment()))
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._commitSupplier_0(context,
                                                      partialProofData,
                                                      productId_0,
                                                      supplierId_0,
                                                      approved_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      registerProduct: async (...args_1) => {
        if (args_1.length !== 6) {
          throw new __compactRuntime.CompactError(`registerProduct: expected 6 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const productId_0 = args_1[1];
        const manifestRoot_0 = args_1[2];
        const manifestCommitment_0 = args_1[3];
        const auditorKey_0 = args_1[4];
        const manufacturerKey_0 = args_1[5];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('registerProduct',
                                     'argument 1 (as invoked from Typescript)',
                                     'halalproof.compact line 167 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(productId_0.buffer instanceof ArrayBuffer && productId_0.BYTES_PER_ELEMENT === 1 && productId_0.length === 32)) {
          __compactRuntime.typeError('registerProduct',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'halalproof.compact line 167 char 1',
                                     'Bytes<32>',
                                     productId_0)
        }
        if (!(manifestRoot_0.buffer instanceof ArrayBuffer && manifestRoot_0.BYTES_PER_ELEMENT === 1 && manifestRoot_0.length === 32)) {
          __compactRuntime.typeError('registerProduct',
                                     'argument 2 (argument 3 as invoked from Typescript)',
                                     'halalproof.compact line 167 char 1',
                                     'Bytes<32>',
                                     manifestRoot_0)
        }
        if (!(manifestCommitment_0.buffer instanceof ArrayBuffer && manifestCommitment_0.BYTES_PER_ELEMENT === 1 && manifestCommitment_0.length === 32)) {
          __compactRuntime.typeError('registerProduct',
                                     'argument 3 (argument 4 as invoked from Typescript)',
                                     'halalproof.compact line 167 char 1',
                                     'Bytes<32>',
                                     manifestCommitment_0)
        }
        if (!(auditorKey_0.buffer instanceof ArrayBuffer && auditorKey_0.BYTES_PER_ELEMENT === 1 && auditorKey_0.length === 32)) {
          __compactRuntime.typeError('registerProduct',
                                     'argument 4 (argument 5 as invoked from Typescript)',
                                     'halalproof.compact line 167 char 1',
                                     'Bytes<32>',
                                     auditorKey_0)
        }
        if (!(manufacturerKey_0.buffer instanceof ArrayBuffer && manufacturerKey_0.BYTES_PER_ELEMENT === 1 && manufacturerKey_0.length === 32)) {
          __compactRuntime.typeError('registerProduct',
                                     'argument 5 (argument 6 as invoked from Typescript)',
                                     'halalproof.compact line 167 char 1',
                                     'Bytes<32>',
                                     manufacturerKey_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_0.toValue(productId_0).concat(_descriptor_0.toValue(manifestRoot_0).concat(_descriptor_0.toValue(manifestCommitment_0).concat(_descriptor_0.toValue(auditorKey_0).concat(_descriptor_0.toValue(manufacturerKey_0))))),
            alignment: _descriptor_0.alignment().concat(_descriptor_0.alignment().concat(_descriptor_0.alignment().concat(_descriptor_0.alignment().concat(_descriptor_0.alignment()))))
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._registerProduct_0(context,
                                                       partialProofData,
                                                       productId_0,
                                                       manifestRoot_0,
                                                       manifestCommitment_0,
                                                       auditorKey_0,
                                                       manufacturerKey_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      updateManifest: async (...args_1) => {
        if (args_1.length !== 4) {
          throw new __compactRuntime.CompactError(`updateManifest: expected 4 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const productId_0 = args_1[1];
        const newRoot_0 = args_1[2];
        const newCommitment_0 = args_1[3];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('updateManifest',
                                     'argument 1 (as invoked from Typescript)',
                                     'halalproof.compact line 190 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(productId_0.buffer instanceof ArrayBuffer && productId_0.BYTES_PER_ELEMENT === 1 && productId_0.length === 32)) {
          __compactRuntime.typeError('updateManifest',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'halalproof.compact line 190 char 1',
                                     'Bytes<32>',
                                     productId_0)
        }
        if (!(newRoot_0.buffer instanceof ArrayBuffer && newRoot_0.BYTES_PER_ELEMENT === 1 && newRoot_0.length === 32)) {
          __compactRuntime.typeError('updateManifest',
                                     'argument 2 (argument 3 as invoked from Typescript)',
                                     'halalproof.compact line 190 char 1',
                                     'Bytes<32>',
                                     newRoot_0)
        }
        if (!(newCommitment_0.buffer instanceof ArrayBuffer && newCommitment_0.BYTES_PER_ELEMENT === 1 && newCommitment_0.length === 32)) {
          __compactRuntime.typeError('updateManifest',
                                     'argument 3 (argument 4 as invoked from Typescript)',
                                     'halalproof.compact line 190 char 1',
                                     'Bytes<32>',
                                     newCommitment_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_0.toValue(productId_0).concat(_descriptor_0.toValue(newRoot_0).concat(_descriptor_0.toValue(newCommitment_0))),
            alignment: _descriptor_0.alignment().concat(_descriptor_0.alignment().concat(_descriptor_0.alignment()))
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._updateManifest_0(context,
                                                      partialProofData,
                                                      productId_0,
                                                      newRoot_0,
                                                      newCommitment_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      attest: async (...args_1) => {
        if (args_1.length !== 3) {
          throw new __compactRuntime.CompactError(`attest: expected 3 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const productId_0 = args_1[1];
        const expiresAt_0 = args_1[2];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('attest',
                                     'argument 1 (as invoked from Typescript)',
                                     'halalproof.compact line 213 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(productId_0.buffer instanceof ArrayBuffer && productId_0.BYTES_PER_ELEMENT === 1 && productId_0.length === 32)) {
          __compactRuntime.typeError('attest',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'halalproof.compact line 213 char 1',
                                     'Bytes<32>',
                                     productId_0)
        }
        if (!(typeof(expiresAt_0) === 'bigint' && expiresAt_0 >= 0n && expiresAt_0 <= 18446744073709551615n)) {
          __compactRuntime.typeError('attest',
                                     'argument 2 (argument 3 as invoked from Typescript)',
                                     'halalproof.compact line 213 char 1',
                                     'Uint<0..18446744073709551616>',
                                     expiresAt_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_0.toValue(productId_0).concat(_descriptor_2.toValue(expiresAt_0)),
            alignment: _descriptor_0.alignment().concat(_descriptor_2.alignment())
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._attest_0(context,
                                              partialProofData,
                                              productId_0,
                                              expiresAt_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      revoke: async (...args_1) => {
        if (args_1.length !== 2) {
          throw new __compactRuntime.CompactError(`revoke: expected 2 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const productId_0 = args_1[1];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('revoke',
                                     'argument 1 (as invoked from Typescript)',
                                     'halalproof.compact line 236 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(productId_0.buffer instanceof ArrayBuffer && productId_0.BYTES_PER_ELEMENT === 1 && productId_0.length === 32)) {
          __compactRuntime.typeError('revoke',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'halalproof.compact line 236 char 1',
                                     'Bytes<32>',
                                     productId_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_0.toValue(productId_0),
            alignment: _descriptor_0.alignment()
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._revoke_0(context,
                                              partialProofData,
                                              productId_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      checkCertification: async (...args_1) => {
        if (args_1.length !== 2) {
          throw new __compactRuntime.CompactError(`checkCertification: expected 2 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const productId_0 = args_1[1];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('checkCertification',
                                     'argument 1 (as invoked from Typescript)',
                                     'halalproof.compact line 263 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(productId_0.buffer instanceof ArrayBuffer && productId_0.BYTES_PER_ELEMENT === 1 && productId_0.length === 32)) {
          __compactRuntime.typeError('checkCertification',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'halalproof.compact line 263 char 1',
                                     'Bytes<32>',
                                     productId_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_0.toValue(productId_0),
            alignment: _descriptor_0.alignment()
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._checkCertification_0(context,
                                                          partialProofData,
                                                          productId_0);
        partialProofData.output = { value: _descriptor_6.toValue(result_0), alignment: _descriptor_6.alignment() };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      answerSupplierQuery: async (...args_1) => {
        if (args_1.length !== 4) {
          throw new __compactRuntime.CompactError(`answerSupplierQuery: expected 4 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const productId_0 = args_1[1];
        const nonce_0 = args_1[2];
        const supplierId_0 = args_1[3];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('answerSupplierQuery',
                                     'argument 1 (as invoked from Typescript)',
                                     'halalproof.compact line 282 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(productId_0.buffer instanceof ArrayBuffer && productId_0.BYTES_PER_ELEMENT === 1 && productId_0.length === 32)) {
          __compactRuntime.typeError('answerSupplierQuery',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'halalproof.compact line 282 char 1',
                                     'Bytes<32>',
                                     productId_0)
        }
        if (!(nonce_0.buffer instanceof ArrayBuffer && nonce_0.BYTES_PER_ELEMENT === 1 && nonce_0.length === 32)) {
          __compactRuntime.typeError('answerSupplierQuery',
                                     'argument 2 (argument 3 as invoked from Typescript)',
                                     'halalproof.compact line 282 char 1',
                                     'Bytes<32>',
                                     nonce_0)
        }
        if (!(supplierId_0.buffer instanceof ArrayBuffer && supplierId_0.BYTES_PER_ELEMENT === 1 && supplierId_0.length === 32)) {
          __compactRuntime.typeError('answerSupplierQuery',
                                     'argument 3 (argument 4 as invoked from Typescript)',
                                     'halalproof.compact line 282 char 1',
                                     'Bytes<32>',
                                     supplierId_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_0.toValue(productId_0).concat(_descriptor_0.toValue(nonce_0).concat(_descriptor_0.toValue(supplierId_0))),
            alignment: _descriptor_0.alignment().concat(_descriptor_0.alignment().concat(_descriptor_0.alignment()))
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._answerSupplierQuery_0(context,
                                                           partialProofData,
                                                           productId_0,
                                                           nonce_0,
                                                           supplierId_0);
        partialProofData.output = { value: [], alignment: [] };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      },
      verifyAnswer: async (...args_1) => {
        if (args_1.length !== 4) {
          throw new __compactRuntime.CompactError(`verifyAnswer: expected 4 arguments (as invoked from Typescript), received ${args_1.length}`);
        }
        const contextOrig_0 = args_1[0];
        const productId_0 = args_1[1];
        const nonce_0 = args_1[2];
        const supplierId_0 = args_1[3];
        if (!(typeof(contextOrig_0) === 'object' && contextOrig_0.callContext.currentQueryContext != undefined)) {
          __compactRuntime.typeError('verifyAnswer',
                                     'argument 1 (as invoked from Typescript)',
                                     'halalproof.compact line 309 char 1',
                                     'CircuitContext',
                                     contextOrig_0)
        }
        if (!(productId_0.buffer instanceof ArrayBuffer && productId_0.BYTES_PER_ELEMENT === 1 && productId_0.length === 32)) {
          __compactRuntime.typeError('verifyAnswer',
                                     'argument 1 (argument 2 as invoked from Typescript)',
                                     'halalproof.compact line 309 char 1',
                                     'Bytes<32>',
                                     productId_0)
        }
        if (!(nonce_0.buffer instanceof ArrayBuffer && nonce_0.BYTES_PER_ELEMENT === 1 && nonce_0.length === 32)) {
          __compactRuntime.typeError('verifyAnswer',
                                     'argument 2 (argument 3 as invoked from Typescript)',
                                     'halalproof.compact line 309 char 1',
                                     'Bytes<32>',
                                     nonce_0)
        }
        if (!(supplierId_0.buffer instanceof ArrayBuffer && supplierId_0.BYTES_PER_ELEMENT === 1 && supplierId_0.length === 32)) {
          __compactRuntime.typeError('verifyAnswer',
                                     'argument 3 (argument 4 as invoked from Typescript)',
                                     'halalproof.compact line 309 char 1',
                                     'Bytes<32>',
                                     supplierId_0)
        }
        const context = __compactRuntime.copyCircuitContext(contextOrig_0);
        const partialProofData = {
          input: {
            value: _descriptor_0.toValue(productId_0).concat(_descriptor_0.toValue(nonce_0).concat(_descriptor_0.toValue(supplierId_0))),
            alignment: _descriptor_0.alignment().concat(_descriptor_0.alignment().concat(_descriptor_0.alignment()))
          },
          output: undefined,
          publicTranscript: [],
          privateTranscriptOutputs: []
        };
        const result_0 = await this._verifyAnswer_0(context,
                                                    partialProofData,
                                                    productId_0,
                                                    nonce_0,
                                                    supplierId_0);
        partialProofData.output = { value: _descriptor_4.toValue(result_0), alignment: _descriptor_4.alignment() };
        __compactRuntime.finalizeCallProofData(context, partialProofData);
        return { result: result_0, context: context, gasCost: context.callContext.currentGasCost };
      }
    };
    this.impureCircuits = {
      commitSupplier: this.circuits.commitSupplier,
      registerProduct: this.circuits.registerProduct,
      updateManifest: this.circuits.updateManifest,
      attest: this.circuits.attest,
      revoke: this.circuits.revoke,
      checkCertification: this.circuits.checkCertification,
      answerSupplierQuery: this.circuits.answerSupplierQuery,
      verifyAnswer: this.circuits.verifyAnswer
    };
    this.provableCircuits = {
      commitSupplier: this.circuits.commitSupplier,
      registerProduct: this.circuits.registerProduct,
      updateManifest: this.circuits.updateManifest,
      attest: this.circuits.attest,
      revoke: this.circuits.revoke,
      checkCertification: this.circuits.checkCertification,
      answerSupplierQuery: this.circuits.answerSupplierQuery,
      verifyAnswer: this.circuits.verifyAnswer
    };
  }
  async initialState(...args_0) {
    if (args_0.length !== 2) {
      throw new __compactRuntime.CompactError(`Contract state constructor: expected 2 arguments (as invoked from Typescript), received ${args_0.length}`);
    }
    const constructorContext_0 = args_0[0];
    const authorityKey_0 = args_0[1];
    if (typeof(constructorContext_0) !== 'object') {
      throw new __compactRuntime.CompactError(`Contract state constructor: expected 'constructorContext' in argument 1 (as invoked from Typescript) to be an object`);
    }
    if (!('initialPrivateState' in constructorContext_0)) {
      throw new __compactRuntime.CompactError(`Contract state constructor: expected 'initialPrivateState' in argument 1 (as invoked from Typescript)`);
    }
    if (!('initialZswapLocalState' in constructorContext_0)) {
      throw new __compactRuntime.CompactError(`Contract state constructor: expected 'initialZswapLocalState' in argument 1 (as invoked from Typescript)`);
    }
    if (typeof(constructorContext_0.initialZswapLocalState) !== 'object') {
      throw new __compactRuntime.CompactError(`Contract state constructor: expected 'initialZswapLocalState' in argument 1 (as invoked from Typescript) to be an object`);
    }
    if (!(authorityKey_0.buffer instanceof ArrayBuffer && authorityKey_0.BYTES_PER_ELEMENT === 1 && authorityKey_0.length === 32)) {
      __compactRuntime.typeError('Contract state constructor',
                                 'argument 1 (argument 2 as invoked from Typescript)',
                                 'halalproof.compact line 163 char 1',
                                 'Bytes<32>',
                                 authorityKey_0)
    }
    const state_0 = new __compactRuntime.ContractState();
    let stateValue_0 = __compactRuntime.StateValue.newArray();
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    stateValue_0 = stateValue_0.arrayPush(__compactRuntime.StateValue.newNull());
    state_0.data = new __compactRuntime.ChargedState(stateValue_0);
    state_0.setOperation('commitSupplier', new __compactRuntime.ContractOperation());
    state_0.setOperation('registerProduct', new __compactRuntime.ContractOperation());
    state_0.setOperation('updateManifest', new __compactRuntime.ContractOperation());
    state_0.setOperation('attest', new __compactRuntime.ContractOperation());
    state_0.setOperation('revoke', new __compactRuntime.ContractOperation());
    state_0.setOperation('checkCertification', new __compactRuntime.ContractOperation());
    state_0.setOperation('answerSupplierQuery', new __compactRuntime.ContractOperation());
    state_0.setOperation('verifyAnswer', new __compactRuntime.ContractOperation());
    const context = __compactRuntime.createCircuitContext({circuitId: 'constructor', contractAddress: __compactRuntime.dummyContractAddress(), coinPublicKeyOrZswapState: constructorContext_0.initialZswapLocalState.coinPublicKey, contractState: state_0.data, privateState: constructorContext_0.initialPrivateState});
    const partialProofData = {
      input: { value: [], alignment: [] },
      output: undefined,
      publicTranscript: [],
      privateTranscriptOutputs: []
    };
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(0n),
                                                                                              alignment: _descriptor_19.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(new Uint8Array(32)),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(1n),
                                                                                              alignment: _descriptor_19.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newMap(
                                                          new __compactRuntime.StateMap()
                                                        ).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(2n),
                                                                                              alignment: _descriptor_19.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newMap(
                                                          new __compactRuntime.StateMap()
                                                        ).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(3n),
                                                                                              alignment: _descriptor_19.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newMap(
                                                          new __compactRuntime.StateMap()
                                                        ).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(4n),
                                                                                              alignment: _descriptor_19.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_2.toValue(0n),
                                                                                              alignment: _descriptor_2.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(5n),
                                                                                              alignment: _descriptor_19.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_2.toValue(0n),
                                                                                              alignment: _descriptor_2.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(6n),
                                                                                              alignment: _descriptor_19.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_2.toValue(0n),
                                                                                              alignment: _descriptor_2.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_19.toValue(0n),
                                                                                              alignment: _descriptor_19.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(authorityKey_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } }]);
    state_0.data = new __compactRuntime.ChargedState(context.callContext.currentQueryContext.state.state);
    return {
      currentContractState: state_0,
      currentPrivateState: context.callContext.currentPrivateState,
      currentZswapLocalState: context.callContext.currentZswapLocalState
    }
  }
  _persistentHash_0(value_0) {
    const result_0 = __compactRuntime.persistentHash(_descriptor_11, value_0);
    return result_0;
  }
  _persistentHash_1(value_0) {
    const result_0 = __compactRuntime.persistentHash(_descriptor_12, value_0);
    return result_0;
  }
  _persistentHash_2(value_0) {
    const result_0 = __compactRuntime.persistentHash(_descriptor_9, value_0);
    return result_0;
  }
  _persistentHash_3(value_0) {
    const result_0 = __compactRuntime.persistentHash(_descriptor_10, value_0);
    return result_0;
  }
  _persistentCommit_0(value_0, rand_0) {
    const result_0 = __compactRuntime.persistentCommit(_descriptor_0,
                                                       value_0,
                                                       rand_0);
    return result_0;
  }
  _persistentCommit_1(value_0, rand_0) {
    const result_0 = __compactRuntime.persistentCommit(_descriptor_4,
                                                       value_0,
                                                       rand_0);
    return result_0;
  }
  _localSecretKey_0(context, partialProofData) {
    const witnessContext_0 = __compactRuntime.createWitnessContext(ledger(context.callContext.currentQueryContext.state), context.callContext.currentPrivateState, context.callContext.currentQueryContext.address);
    const [nextPrivateState_0, result_0] = this.witnesses.localSecretKey(witnessContext_0);
    context.callContext.currentPrivateState = nextPrivateState_0;
    if (!(result_0.buffer instanceof ArrayBuffer && result_0.BYTES_PER_ELEMENT === 1 && result_0.length === 32)) {
      __compactRuntime.typeError('localSecretKey',
                                 'return value',
                                 'halalproof.compact line 61 char 1',
                                 'Bytes<32>',
                                 result_0)
    }
    partialProofData.privateTranscriptOutputs.push({
      value: _descriptor_0.toValue(result_0),
      alignment: _descriptor_0.alignment()
    });
    return result_0;
  }
  _manifestDigest_0(context, partialProofData) {
    const witnessContext_0 = __compactRuntime.createWitnessContext(ledger(context.callContext.currentQueryContext.state), context.callContext.currentPrivateState, context.callContext.currentQueryContext.address);
    const [nextPrivateState_0, result_0] = this.witnesses.manifestDigest(witnessContext_0);
    context.callContext.currentPrivateState = nextPrivateState_0;
    if (!(result_0.buffer instanceof ArrayBuffer && result_0.BYTES_PER_ELEMENT === 1 && result_0.length === 32)) {
      __compactRuntime.typeError('manifestDigest',
                                 'return value',
                                 'halalproof.compact line 62 char 1',
                                 'Bytes<32>',
                                 result_0)
    }
    partialProofData.privateTranscriptOutputs.push({
      value: _descriptor_0.toValue(result_0),
      alignment: _descriptor_0.alignment()
    });
    return result_0;
  }
  _manifestSalt_0(context, partialProofData) {
    const witnessContext_0 = __compactRuntime.createWitnessContext(ledger(context.callContext.currentQueryContext.state), context.callContext.currentPrivateState, context.callContext.currentQueryContext.address);
    const [nextPrivateState_0, result_0] = this.witnesses.manifestSalt(witnessContext_0);
    context.callContext.currentPrivateState = nextPrivateState_0;
    if (!(result_0.buffer instanceof ArrayBuffer && result_0.BYTES_PER_ELEMENT === 1 && result_0.length === 32)) {
      __compactRuntime.typeError('manifestSalt',
                                 'return value',
                                 'halalproof.compact line 63 char 1',
                                 'Bytes<32>',
                                 result_0)
    }
    partialProofData.privateTranscriptOutputs.push({
      value: _descriptor_0.toValue(result_0),
      alignment: _descriptor_0.alignment()
    });
    return result_0;
  }
  _manifestSiblings_0(context, partialProofData) {
    const witnessContext_0 = __compactRuntime.createWitnessContext(ledger(context.callContext.currentQueryContext.state), context.callContext.currentPrivateState, context.callContext.currentQueryContext.address);
    const [nextPrivateState_0, result_0] = this.witnesses.manifestSiblings(witnessContext_0);
    context.callContext.currentPrivateState = nextPrivateState_0;
    if (!(Array.isArray(result_0) && result_0.length === 8 && result_0.every((t) => t.buffer instanceof ArrayBuffer && t.BYTES_PER_ELEMENT === 1 && t.length === 32))) {
      __compactRuntime.typeError('manifestSiblings',
                                 'return value',
                                 'halalproof.compact line 64 char 1',
                                 'Vector<8, Bytes<32>>',
                                 result_0)
    }
    partialProofData.privateTranscriptOutputs.push({
      value: _descriptor_7.toValue(result_0),
      alignment: _descriptor_7.alignment()
    });
    return result_0;
  }
  _manifestBits_0(context, partialProofData) {
    const witnessContext_0 = __compactRuntime.createWitnessContext(ledger(context.callContext.currentQueryContext.state), context.callContext.currentPrivateState, context.callContext.currentQueryContext.address);
    const [nextPrivateState_0, result_0] = this.witnesses.manifestBits(witnessContext_0);
    context.callContext.currentPrivateState = nextPrivateState_0;
    if (!(Array.isArray(result_0) && result_0.length === 8 && result_0.every((t) => typeof(t) === 'boolean'))) {
      __compactRuntime.typeError('manifestBits',
                                 'return value',
                                 'halalproof.compact line 65 char 1',
                                 'Vector<8, Boolean>',
                                 result_0)
    }
    partialProofData.privateTranscriptOutputs.push({
      value: _descriptor_8.toValue(result_0),
      alignment: _descriptor_8.alignment()
    });
    return result_0;
  }
  _supplierApproved_0(context, partialProofData) {
    const witnessContext_0 = __compactRuntime.createWitnessContext(ledger(context.callContext.currentQueryContext.state), context.callContext.currentPrivateState, context.callContext.currentQueryContext.address);
    const [nextPrivateState_0, result_0] = this.witnesses.supplierApproved(witnessContext_0);
    context.callContext.currentPrivateState = nextPrivateState_0;
    if (!(typeof(result_0) === 'boolean')) {
      __compactRuntime.typeError('supplierApproved',
                                 'return value',
                                 'halalproof.compact line 66 char 1',
                                 'Boolean',
                                 result_0)
    }
    partialProofData.privateTranscriptOutputs.push({
      value: _descriptor_4.toValue(result_0),
      alignment: _descriptor_4.alignment()
    });
    return result_0;
  }
  _deriveKey_0(sk_0) {
    return this._persistentHash_1([new Uint8Array([104, 97, 108, 97, 108, 112, 114, 111, 111, 102, 58, 107, 101, 121, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
                                   sk_0]);
  }
  _manifestLeaf_0(entry_0) {
    return this._persistentHash_1([new Uint8Array([104, 97, 108, 97, 108, 112, 114, 111, 111, 102, 58, 108, 101, 97, 102, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
                                   entry_0]);
  }
  _supplierLeaf_0(supplierId_0, approved_0) {
    const flag_0 = approved_0 ?
                   new Uint8Array([104, 97, 108, 97, 108, 112, 114, 111, 111, 102, 58, 97, 112, 112, 114, 111, 118, 101, 100, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
                   :
                   new Uint8Array([104, 97, 108, 97, 108, 112, 114, 111, 111, 102, 58, 114, 101, 106, 101, 99, 116, 101, 100, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    return this._persistentHash_3([new Uint8Array([104, 97, 108, 97, 108, 112, 114, 111, 111, 102, 58, 115, 117, 112, 112, 108, 105, 101, 114, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
                                   supplierId_0,
                                   flag_0]);
  }
  _nodeHash_0(left_0, right_0) {
    return this._persistentHash_3([new Uint8Array([104, 97, 108, 97, 108, 112, 114, 111, 111, 102, 58, 110, 111, 100, 101, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
                                   left_0,
                                   right_0]);
  }
  _merkleRoot_0(leaf_0, siblings_0, bits_0) {
    const r0_0 = bits_0[0] ?
                 this._nodeHash_0(siblings_0[0], leaf_0) :
                 this._nodeHash_0(leaf_0, siblings_0[0]);
    const r1_0 = bits_0[1] ?
                 this._nodeHash_0(siblings_0[1], r0_0) :
                 this._nodeHash_0(r0_0, siblings_0[1]);
    const r2_0 = bits_0[2] ?
                 this._nodeHash_0(siblings_0[2], r1_0) :
                 this._nodeHash_0(r1_0, siblings_0[2]);
    const r3_0 = bits_0[3] ?
                 this._nodeHash_0(siblings_0[3], r2_0) :
                 this._nodeHash_0(r2_0, siblings_0[3]);
    const r4_0 = bits_0[4] ?
                 this._nodeHash_0(siblings_0[4], r3_0) :
                 this._nodeHash_0(r3_0, siblings_0[4]);
    const r5_0 = bits_0[5] ?
                 this._nodeHash_0(siblings_0[5], r4_0) :
                 this._nodeHash_0(r4_0, siblings_0[5]);
    const r6_0 = bits_0[6] ?
                 this._nodeHash_0(siblings_0[6], r5_0) :
                 this._nodeHash_0(r5_0, siblings_0[6]);
    const r7_0 = bits_0[7] ?
                 this._nodeHash_0(siblings_0[7], r6_0) :
                 this._nodeHash_0(r6_0, siblings_0[7]);
    return r7_0;
  }
  _manifestCommitment_0(digest_0, salt_0) {
    return this._persistentCommit_0(digest_0, salt_0);
  }
  _answerKey_0(productId_0, nonce_0, supplierId_0) {
    return this._persistentHash_0([new Uint8Array([104, 97, 108, 97, 108, 112, 114, 111, 111, 102, 58, 97, 110, 115, 119, 101, 114, 58, 118, 49, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
                                   productId_0,
                                   nonce_0,
                                   supplierId_0]);
  }
  _supplierSaltOf_0(sk_0) {
    return this._persistentHash_1([new Uint8Array([104, 97, 108, 97, 108, 112, 114, 111, 111, 102, 58, 115, 117, 112, 112, 108, 105, 101, 114, 45, 115, 97, 108, 116, 58, 118, 49, 0, 0, 0, 0, 0]),
                                   sk_0]);
  }
  _supplierKey_0(productId_0, manifestRoot_0, supplierId_0, salt_0) {
    return this._persistentHash_2([new Uint8Array([104, 97, 108, 97, 108, 112, 114, 111, 111, 102, 58, 115, 117, 112, 112, 108, 105, 101, 114, 45, 107, 101, 121, 58, 118, 50, 0, 0, 0, 0, 0, 0]),
                                   productId_0,
                                   manifestRoot_0,
                                   supplierId_0,
                                   salt_0]);
  }
  _supplierBlinding_0(slot_0, salt_0) {
    return this._persistentHash_3([new Uint8Array([104, 97, 108, 97, 108, 112, 114, 111, 111, 102, 58, 115, 117, 112, 112, 108, 105, 101, 114, 45, 98, 108, 105, 110, 100, 58, 118, 49, 0, 0, 0, 0]),
                                   slot_0,
                                   salt_0]);
  }
  async _commitSupplier_0(context,
                          partialProofData,
                          productId_0,
                          supplierId_0,
                          approved_0)
  {
    const pid_0 = productId_0;
    __compactRuntime.assert(_descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                      partialProofData,
                                                                                      [
                                                                                       { dup: { n: 0 } },
                                                                                       { idx: { cached: false,
                                                                                                pushPath: false,
                                                                                                path: [
                                                                                                       { tag: 'value',
                                                                                                         value: { value: _descriptor_19.toValue(1n),
                                                                                                                  alignment: _descriptor_19.alignment() } }] } },
                                                                                       { push: { storage: false,
                                                                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(pid_0),
                                                                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                                                                       'member',
                                                                                       { popeq: { cached: true,
                                                                                                  result: undefined } }]).value),
                            'Product is not registered');
    const record_0 = _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                               partialProofData,
                                                                               [
                                                                                { dup: { n: 0 } },
                                                                                { idx: { cached: false,
                                                                                         pushPath: false,
                                                                                         path: [
                                                                                                { tag: 'value',
                                                                                                  value: { value: _descriptor_19.toValue(1n),
                                                                                                           alignment: _descriptor_19.alignment() } }] } },
                                                                                { idx: { cached: false,
                                                                                         pushPath: false,
                                                                                         path: [
                                                                                                { tag: 'value',
                                                                                                  value: { value: _descriptor_0.toValue(pid_0),
                                                                                                           alignment: _descriptor_0.alignment() } }] } },
                                                                                { popeq: { cached: false,
                                                                                           result: undefined } }]).value);
    const sk_0 = this._localSecretKey_0(context, partialProofData);
    __compactRuntime.assert(this._equal_0(this._deriveKey_0(sk_0),
                                          record_0.manufacturer),
                            "Only the product's manufacturer may commit a supplier flag");
    __compactRuntime.assert(record_0.status !== 2, 'Product is revoked');
    __compactRuntime.assert(record_0.status === 0,
                            'Supplier flags are fixed once the product is certified');
    const salt_0 = this._supplierSaltOf_0(sk_0);
    const slot_0 = this._supplierKey_0(pid_0,
                                       record_0.manifestRoot,
                                       supplierId_0,
                                       salt_0);
    __compactRuntime.assert(!_descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                       partialProofData,
                                                                                       [
                                                                                        { dup: { n: 0 } },
                                                                                        { idx: { cached: false,
                                                                                                 pushPath: false,
                                                                                                 path: [
                                                                                                        { tag: 'value',
                                                                                                          value: { value: _descriptor_19.toValue(2n),
                                                                                                                   alignment: _descriptor_19.alignment() } }] } },
                                                                                        { push: { storage: false,
                                                                                                  value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(slot_0),
                                                                                                                                               alignment: _descriptor_0.alignment() }).encode() } },
                                                                                        'member',
                                                                                        { popeq: { cached: true,
                                                                                                   result: undefined } }]).value),
                            'Supplier already committed');
    const tmp_0 = this._persistentCommit_1(approved_0,
                                           this._supplierBlinding_0(slot_0,
                                                                    salt_0));
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_19.toValue(2n),
                                                                  alignment: _descriptor_19.alignment() } }] } },
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(slot_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(tmp_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  async _registerProduct_0(context,
                           partialProofData,
                           productId_0,
                           manifestRoot_0,
                           manifestCommitment_0,
                           auditorKey_0,
                           manufacturerKey_0)
  {
    const pid_0 = productId_0;
    __compactRuntime.assert(this._equal_1(this._deriveKey_0(this._localSecretKey_0(context,
                                                                                   partialProofData)),
                                          _descriptor_0.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                                    partialProofData,
                                                                                                    [
                                                                                                     { dup: { n: 0 } },
                                                                                                     { idx: { cached: false,
                                                                                                              pushPath: false,
                                                                                                              path: [
                                                                                                                     { tag: 'value',
                                                                                                                       value: { value: _descriptor_19.toValue(0n),
                                                                                                                                alignment: _descriptor_19.alignment() } }] } },
                                                                                                     { popeq: { cached: false,
                                                                                                                result: undefined } }]).value)),
                            'Only the registry authority may register a product');
    __compactRuntime.assert(!_descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                       partialProofData,
                                                                                       [
                                                                                        { dup: { n: 0 } },
                                                                                        { idx: { cached: false,
                                                                                                 pushPath: false,
                                                                                                 path: [
                                                                                                        { tag: 'value',
                                                                                                          value: { value: _descriptor_19.toValue(1n),
                                                                                                                   alignment: _descriptor_19.alignment() } }] } },
                                                                                        { push: { storage: false,
                                                                                                  value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(pid_0),
                                                                                                                                               alignment: _descriptor_0.alignment() }).encode() } },
                                                                                        'member',
                                                                                        { popeq: { cached: true,
                                                                                                   result: undefined } }]).value),
                            'Product already registered');
    const tmp_0 = { manifestRoot: manifestRoot_0,
                    manifestCommitment: manifestCommitment_0,
                    auditor: auditorKey_0,
                    manufacturer: manufacturerKey_0,
                    status: 0,
                    expiresAt: 0n };
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_19.toValue(1n),
                                                                  alignment: _descriptor_19.alignment() } }] } },
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(pid_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_3.toValue(tmp_0),
                                                                                              alignment: _descriptor_3.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 1 } }]);
    const tmp_1 = 1n;
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_19.toValue(4n),
                                                                  alignment: _descriptor_19.alignment() } }] } },
                                       { addi: { immediate: parseInt(__compactRuntime.valueToBigInt(
                                                              { value: _descriptor_5.toValue(tmp_1),
                                                                alignment: _descriptor_5.alignment() }
                                                                .value
                                                            )) } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  async _updateManifest_0(context,
                          partialProofData,
                          productId_0,
                          newRoot_0,
                          newCommitment_0)
  {
    const pid_0 = productId_0;
    __compactRuntime.assert(this._equal_2(this._deriveKey_0(this._localSecretKey_0(context,
                                                                                   partialProofData)),
                                          _descriptor_0.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                                    partialProofData,
                                                                                                    [
                                                                                                     { dup: { n: 0 } },
                                                                                                     { idx: { cached: false,
                                                                                                              pushPath: false,
                                                                                                              path: [
                                                                                                                     { tag: 'value',
                                                                                                                       value: { value: _descriptor_19.toValue(0n),
                                                                                                                                alignment: _descriptor_19.alignment() } }] } },
                                                                                                     { popeq: { cached: false,
                                                                                                                result: undefined } }]).value)),
                            'Only the registry authority may rotate a manifest');
    __compactRuntime.assert(_descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                      partialProofData,
                                                                                      [
                                                                                       { dup: { n: 0 } },
                                                                                       { idx: { cached: false,
                                                                                                pushPath: false,
                                                                                                path: [
                                                                                                       { tag: 'value',
                                                                                                         value: { value: _descriptor_19.toValue(1n),
                                                                                                                  alignment: _descriptor_19.alignment() } }] } },
                                                                                       { push: { storage: false,
                                                                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(pid_0),
                                                                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                                                                       'member',
                                                                                       { popeq: { cached: true,
                                                                                                  result: undefined } }]).value),
                            'Product is not registered');
    const record_0 = _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                               partialProofData,
                                                                               [
                                                                                { dup: { n: 0 } },
                                                                                { idx: { cached: false,
                                                                                         pushPath: false,
                                                                                         path: [
                                                                                                { tag: 'value',
                                                                                                  value: { value: _descriptor_19.toValue(1n),
                                                                                                           alignment: _descriptor_19.alignment() } }] } },
                                                                                { idx: { cached: false,
                                                                                         pushPath: false,
                                                                                         path: [
                                                                                                { tag: 'value',
                                                                                                  value: { value: _descriptor_0.toValue(pid_0),
                                                                                                           alignment: _descriptor_0.alignment() } }] } },
                                                                                { popeq: { cached: false,
                                                                                           result: undefined } }]).value);
    __compactRuntime.assert(record_0.status !== 2, 'Product is revoked');
    const tmp_0 = { manifestRoot: newRoot_0,
                    manifestCommitment: newCommitment_0,
                    auditor: record_0.auditor,
                    manufacturer: record_0.manufacturer,
                    status: 0,
                    expiresAt: 0n };
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_19.toValue(1n),
                                                                  alignment: _descriptor_19.alignment() } }] } },
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(pid_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_3.toValue(tmp_0),
                                                                                              alignment: _descriptor_3.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  async _attest_0(context, partialProofData, productId_0, expiresAt_0) {
    const pid_0 = productId_0;
    const exp_0 = expiresAt_0;
    __compactRuntime.assert(_descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                      partialProofData,
                                                                                      [
                                                                                       { dup: { n: 0 } },
                                                                                       { idx: { cached: false,
                                                                                                pushPath: false,
                                                                                                path: [
                                                                                                       { tag: 'value',
                                                                                                         value: { value: _descriptor_19.toValue(1n),
                                                                                                                  alignment: _descriptor_19.alignment() } }] } },
                                                                                       { push: { storage: false,
                                                                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(pid_0),
                                                                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                                                                       'member',
                                                                                       { popeq: { cached: true,
                                                                                                  result: undefined } }]).value),
                            'Product is not registered');
    const record_0 = _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                               partialProofData,
                                                                               [
                                                                                { dup: { n: 0 } },
                                                                                { idx: { cached: false,
                                                                                         pushPath: false,
                                                                                         path: [
                                                                                                { tag: 'value',
                                                                                                  value: { value: _descriptor_19.toValue(1n),
                                                                                                           alignment: _descriptor_19.alignment() } }] } },
                                                                                { idx: { cached: false,
                                                                                         pushPath: false,
                                                                                         path: [
                                                                                                { tag: 'value',
                                                                                                  value: { value: _descriptor_0.toValue(pid_0),
                                                                                                           alignment: _descriptor_0.alignment() } }] } },
                                                                                { popeq: { cached: false,
                                                                                           result: undefined } }]).value);
    __compactRuntime.assert(this._equal_3(this._deriveKey_0(this._localSecretKey_0(context,
                                                                                   partialProofData)),
                                          record_0.auditor),
                            'Only the assigned auditor may attest');
    __compactRuntime.assert(record_0.status !== 2, 'Product is revoked');
    __compactRuntime.assert(this._equal_4(this._persistentCommit_0(this._manifestDigest_0(context,
                                                                                          partialProofData),
                                                                   this._manifestSalt_0(context,
                                                                                        partialProofData)),
                                          record_0.manifestCommitment),
                            'Auditor did not see this manifest');
    __compactRuntime.assert(_descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                      partialProofData,
                                                                                      [
                                                                                       { dup: { n: 2 } },
                                                                                       { idx: { cached: true,
                                                                                                pushPath: false,
                                                                                                path: [
                                                                                                       { tag: 'value',
                                                                                                         value: { value: _descriptor_19.toValue(2n),
                                                                                                                  alignment: _descriptor_19.alignment() } }] } },
                                                                                       { push: { storage: false,
                                                                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_2.toValue(exp_0),
                                                                                                                                              alignment: _descriptor_2.alignment() }).encode() } },
                                                                                       'lt',
                                                                                       { popeq: { cached: true,
                                                                                                  result: undefined } }]).value),
                            'Expiry must be in the future');
    const tmp_0 = { manifestRoot: record_0.manifestRoot,
                    manifestCommitment: record_0.manifestCommitment,
                    auditor: record_0.auditor,
                    manufacturer: record_0.manufacturer,
                    status: 1,
                    expiresAt: exp_0 };
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_19.toValue(1n),
                                                                  alignment: _descriptor_19.alignment() } }] } },
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(pid_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_3.toValue(tmp_0),
                                                                                              alignment: _descriptor_3.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 1 } }]);
    const tmp_1 = 1n;
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_19.toValue(5n),
                                                                  alignment: _descriptor_19.alignment() } }] } },
                                       { addi: { immediate: parseInt(__compactRuntime.valueToBigInt(
                                                              { value: _descriptor_5.toValue(tmp_1),
                                                                alignment: _descriptor_5.alignment() }
                                                                .value
                                                            )) } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  async _revoke_0(context, partialProofData, productId_0) {
    const pid_0 = productId_0;
    __compactRuntime.assert(_descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                      partialProofData,
                                                                                      [
                                                                                       { dup: { n: 0 } },
                                                                                       { idx: { cached: false,
                                                                                                pushPath: false,
                                                                                                path: [
                                                                                                       { tag: 'value',
                                                                                                         value: { value: _descriptor_19.toValue(1n),
                                                                                                                  alignment: _descriptor_19.alignment() } }] } },
                                                                                       { push: { storage: false,
                                                                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(pid_0),
                                                                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                                                                       'member',
                                                                                       { popeq: { cached: true,
                                                                                                  result: undefined } }]).value),
                            'Product is not registered');
    const record_0 = _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                               partialProofData,
                                                                               [
                                                                                { dup: { n: 0 } },
                                                                                { idx: { cached: false,
                                                                                         pushPath: false,
                                                                                         path: [
                                                                                                { tag: 'value',
                                                                                                  value: { value: _descriptor_19.toValue(1n),
                                                                                                           alignment: _descriptor_19.alignment() } }] } },
                                                                                { idx: { cached: false,
                                                                                         pushPath: false,
                                                                                         path: [
                                                                                                { tag: 'value',
                                                                                                  value: { value: _descriptor_0.toValue(pid_0),
                                                                                                           alignment: _descriptor_0.alignment() } }] } },
                                                                                { popeq: { cached: false,
                                                                                           result: undefined } }]).value);
    const caller_0 = this._deriveKey_0(this._localSecretKey_0(context,
                                                              partialProofData));
    const isAuditor_0 = this._equal_5(caller_0, record_0.auditor);
    const isAuthority_0 = this._equal_6(caller_0,
                                        _descriptor_0.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                                  partialProofData,
                                                                                                  [
                                                                                                   { dup: { n: 0 } },
                                                                                                   { idx: { cached: false,
                                                                                                            pushPath: false,
                                                                                                            path: [
                                                                                                                   { tag: 'value',
                                                                                                                     value: { value: _descriptor_19.toValue(0n),
                                                                                                                              alignment: _descriptor_19.alignment() } }] } },
                                                                                                   { popeq: { cached: false,
                                                                                                              result: undefined } }]).value));
    __compactRuntime.assert(isAuditor_0 || isAuthority_0,
                            'Only the auditor or the registry authority may revoke');
    __compactRuntime.assert(record_0.status !== 2, 'Already revoked');
    const tmp_0 = { manifestRoot: record_0.manifestRoot,
                    manifestCommitment: record_0.manifestCommitment,
                    auditor: record_0.auditor,
                    manufacturer: record_0.manufacturer,
                    status: 2,
                    expiresAt: record_0.expiresAt };
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_19.toValue(1n),
                                                                  alignment: _descriptor_19.alignment() } }] } },
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(pid_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_3.toValue(tmp_0),
                                                                                              alignment: _descriptor_3.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 1 } }]);
    const tmp_1 = 1n;
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_19.toValue(6n),
                                                                  alignment: _descriptor_19.alignment() } }] } },
                                       { addi: { immediate: parseInt(__compactRuntime.valueToBigInt(
                                                              { value: _descriptor_5.toValue(tmp_1),
                                                                alignment: _descriptor_5.alignment() }
                                                                .value
                                                            )) } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  async _checkCertification_0(context, partialProofData, productId_0) {
    const pid_0 = productId_0;
    if (!_descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                   partialProofData,
                                                                   [
                                                                    { dup: { n: 0 } },
                                                                    { idx: { cached: false,
                                                                             pushPath: false,
                                                                             path: [
                                                                                    { tag: 'value',
                                                                                      value: { value: _descriptor_19.toValue(1n),
                                                                                               alignment: _descriptor_19.alignment() } }] } },
                                                                    { push: { storage: false,
                                                                              value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(pid_0),
                                                                                                                           alignment: _descriptor_0.alignment() }).encode() } },
                                                                    'member',
                                                                    { popeq: { cached: true,
                                                                               result: undefined } }]).value))
    {
      return [false, 0n];
    } else {
      const record_0 = _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                 partialProofData,
                                                                                 [
                                                                                  { dup: { n: 0 } },
                                                                                  { idx: { cached: false,
                                                                                           pushPath: false,
                                                                                           path: [
                                                                                                  { tag: 'value',
                                                                                                    value: { value: _descriptor_19.toValue(1n),
                                                                                                             alignment: _descriptor_19.alignment() } }] } },
                                                                                  { idx: { cached: false,
                                                                                           pushPath: false,
                                                                                           path: [
                                                                                                  { tag: 'value',
                                                                                                    value: { value: _descriptor_0.toValue(pid_0),
                                                                                                             alignment: _descriptor_0.alignment() } }] } },
                                                                                  { popeq: { cached: false,
                                                                                             result: undefined } }]).value);
      let tmp_0;
      const valid_0 = record_0.status === 1
                      &&
                      (tmp_0 = record_0.expiresAt,
                       _descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                 partialProofData,
                                                                                 [
                                                                                  { dup: { n: 2 } },
                                                                                  { idx: { cached: true,
                                                                                           pushPath: false,
                                                                                           path: [
                                                                                                  { tag: 'value',
                                                                                                    value: { value: _descriptor_19.toValue(2n),
                                                                                                             alignment: _descriptor_19.alignment() } }] } },
                                                                                  { push: { storage: false,
                                                                                            value: __compactRuntime.StateValue.newCell({ value: _descriptor_2.toValue(tmp_0),
                                                                                                                                         alignment: _descriptor_2.alignment() }).encode() } },
                                                                                  'lt',
                                                                                  { popeq: { cached: true,
                                                                                             result: undefined } }]).value));
      return [valid_0, record_0.expiresAt];
    }
  }
  async _answerSupplierQuery_0(context,
                               partialProofData,
                               productId_0,
                               nonce_0,
                               supplierId_0)
  {
    const pid_0 = productId_0;
    __compactRuntime.assert(_descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                      partialProofData,
                                                                                      [
                                                                                       { dup: { n: 0 } },
                                                                                       { idx: { cached: false,
                                                                                                pushPath: false,
                                                                                                path: [
                                                                                                       { tag: 'value',
                                                                                                         value: { value: _descriptor_19.toValue(1n),
                                                                                                                  alignment: _descriptor_19.alignment() } }] } },
                                                                                       { push: { storage: false,
                                                                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(pid_0),
                                                                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                                                                       'member',
                                                                                       { popeq: { cached: true,
                                                                                                  result: undefined } }]).value),
                            'Product is not registered');
    const record_0 = _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                               partialProofData,
                                                                               [
                                                                                { dup: { n: 0 } },
                                                                                { idx: { cached: false,
                                                                                         pushPath: false,
                                                                                         path: [
                                                                                                { tag: 'value',
                                                                                                  value: { value: _descriptor_19.toValue(1n),
                                                                                                           alignment: _descriptor_19.alignment() } }] } },
                                                                                { idx: { cached: false,
                                                                                         pushPath: false,
                                                                                         path: [
                                                                                                { tag: 'value',
                                                                                                  value: { value: _descriptor_0.toValue(pid_0),
                                                                                                           alignment: _descriptor_0.alignment() } }] } },
                                                                                { popeq: { cached: false,
                                                                                           result: undefined } }]).value);
    __compactRuntime.assert(record_0.status === 1, 'Product is not certified');
    let tmp_0;
    __compactRuntime.assert((tmp_0 = record_0.expiresAt,
                             _descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                       partialProofData,
                                                                                       [
                                                                                        { dup: { n: 2 } },
                                                                                        { idx: { cached: true,
                                                                                                 pushPath: false,
                                                                                                 path: [
                                                                                                        { tag: 'value',
                                                                                                          value: { value: _descriptor_19.toValue(2n),
                                                                                                                   alignment: _descriptor_19.alignment() } }] } },
                                                                                        { push: { storage: false,
                                                                                                  value: __compactRuntime.StateValue.newCell({ value: _descriptor_2.toValue(tmp_0),
                                                                                                                                               alignment: _descriptor_2.alignment() }).encode() } },
                                                                                        'lt',
                                                                                        { popeq: { cached: true,
                                                                                                   result: undefined } }]).value)),
                            'Certificate has expired');
    const sk_0 = this._localSecretKey_0(context, partialProofData);
    __compactRuntime.assert(this._equal_7(this._deriveKey_0(sk_0),
                                          record_0.manufacturer),
                            "Only the product's manufacturer may answer a supplier challenge");
    const approved_0 = this._supplierApproved_0(context, partialProofData);
    __compactRuntime.assert(this._equal_8(this._merkleRoot_0(this._supplierLeaf_0(supplierId_0,
                                                                                  approved_0),
                                                             this._manifestSiblings_0(context,
                                                                                      partialProofData),
                                                             this._manifestBits_0(context,
                                                                                  partialProofData)),
                                          record_0.manifestRoot),
                            'Supplier is not part of this manifest');
    const salt_0 = this._supplierSaltOf_0(sk_0);
    const slot_0 = this._supplierKey_0(pid_0,
                                       record_0.manifestRoot,
                                       supplierId_0,
                                       salt_0);
    __compactRuntime.assert(_descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                      partialProofData,
                                                                                      [
                                                                                       { dup: { n: 0 } },
                                                                                       { idx: { cached: false,
                                                                                                pushPath: false,
                                                                                                path: [
                                                                                                       { tag: 'value',
                                                                                                         value: { value: _descriptor_19.toValue(2n),
                                                                                                                  alignment: _descriptor_19.alignment() } }] } },
                                                                                       { push: { storage: false,
                                                                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(slot_0),
                                                                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                                                                       'member',
                                                                                       { popeq: { cached: true,
                                                                                                  result: undefined } }]).value),
                            'Supplier was never committed');
    __compactRuntime.assert(this._equal_9(_descriptor_0.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                                    partialProofData,
                                                                                                    [
                                                                                                     { dup: { n: 0 } },
                                                                                                     { idx: { cached: false,
                                                                                                              pushPath: false,
                                                                                                              path: [
                                                                                                                     { tag: 'value',
                                                                                                                       value: { value: _descriptor_19.toValue(2n),
                                                                                                                                alignment: _descriptor_19.alignment() } }] } },
                                                                                                     { idx: { cached: false,
                                                                                                              pushPath: false,
                                                                                                              path: [
                                                                                                                     { tag: 'value',
                                                                                                                       value: { value: _descriptor_0.toValue(slot_0),
                                                                                                                                alignment: _descriptor_0.alignment() } }] } },
                                                                                                     { popeq: { cached: false,
                                                                                                                result: undefined } }]).value),
                                          this._persistentCommit_1(approved_0,
                                                                   this._supplierBlinding_0(slot_0,
                                                                                            salt_0))),
                            'Approval flag does not match its commitment');
    const key_0 = this._answerKey_0(pid_0, nonce_0, supplierId_0);
    __compactRuntime.assert(!_descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                       partialProofData,
                                                                                       [
                                                                                        { dup: { n: 0 } },
                                                                                        { idx: { cached: false,
                                                                                                 pushPath: false,
                                                                                                 path: [
                                                                                                        { tag: 'value',
                                                                                                          value: { value: _descriptor_19.toValue(3n),
                                                                                                                   alignment: _descriptor_19.alignment() } }] } },
                                                                                        { push: { storage: false,
                                                                                                  value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(key_0),
                                                                                                                                               alignment: _descriptor_0.alignment() }).encode() } },
                                                                                        'member',
                                                                                        { popeq: { cached: true,
                                                                                                   result: undefined } }]).value),
                            'Answer already published for this challenge');
    __compactRuntime.queryLedgerState(context,
                                      partialProofData,
                                      [
                                       { idx: { cached: false,
                                                pushPath: true,
                                                path: [
                                                       { tag: 'value',
                                                         value: { value: _descriptor_19.toValue(3n),
                                                                  alignment: _descriptor_19.alignment() } }] } },
                                       { push: { storage: false,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(key_0),
                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                       { push: { storage: true,
                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_4.toValue(approved_0),
                                                                                              alignment: _descriptor_4.alignment() }).encode() } },
                                       { ins: { cached: false, n: 1 } },
                                       { ins: { cached: true, n: 1 } }]);
    return [];
  }
  async _verifyAnswer_0(context,
                        partialProofData,
                        productId_0,
                        nonce_0,
                        supplierId_0)
  {
    const key_0 = this._answerKey_0(productId_0, nonce_0, supplierId_0);
    __compactRuntime.assert(_descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                                      partialProofData,
                                                                                      [
                                                                                       { dup: { n: 0 } },
                                                                                       { idx: { cached: false,
                                                                                                pushPath: false,
                                                                                                path: [
                                                                                                       { tag: 'value',
                                                                                                         value: { value: _descriptor_19.toValue(3n),
                                                                                                                  alignment: _descriptor_19.alignment() } }] } },
                                                                                       { push: { storage: false,
                                                                                                 value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(key_0),
                                                                                                                                              alignment: _descriptor_0.alignment() }).encode() } },
                                                                                       'member',
                                                                                       { popeq: { cached: true,
                                                                                                  result: undefined } }]).value),
                            'No published answer for this challenge');
    return _descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                     partialProofData,
                                                                     [
                                                                      { dup: { n: 0 } },
                                                                      { idx: { cached: false,
                                                                               pushPath: false,
                                                                               path: [
                                                                                      { tag: 'value',
                                                                                        value: { value: _descriptor_19.toValue(3n),
                                                                                                 alignment: _descriptor_19.alignment() } }] } },
                                                                      { idx: { cached: false,
                                                                               pushPath: false,
                                                                               path: [
                                                                                      { tag: 'value',
                                                                                        value: { value: _descriptor_0.toValue(key_0),
                                                                                                 alignment: _descriptor_0.alignment() } }] } },
                                                                      { popeq: { cached: false,
                                                                                 result: undefined } }]).value);
  }
  _equal_0(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_1(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_2(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_3(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_4(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_5(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_6(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_7(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_8(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
  _equal_9(x0, y0) {
    if (!x0.every((x, i) => y0[i] === x)) { return false; }
    return true;
  }
}
export function ledger(stateOrChargedState) {
  const state = stateOrChargedState instanceof __compactRuntime.StateValue ? stateOrChargedState : stateOrChargedState.state;
  const chargedState = stateOrChargedState instanceof __compactRuntime.StateValue ? new __compactRuntime.ChargedState(stateOrChargedState) : stateOrChargedState;
  const context = {
    callContext: { currentQueryContext: new __compactRuntime.QueryContext(chargedState, __compactRuntime.dummyContractAddress()), currentGasCost: __compactRuntime.emptyRunningCost() },
    costModel: __compactRuntime.CostModel.initialCostModel()
  };
  const partialProofData = {
    input: { value: [], alignment: [] },
    output: undefined,
    publicTranscript: [],
    privateTranscriptOutputs: []
  };
  return {
    get authority() {
      return _descriptor_0.fromValue(__compactRuntime.queryLedgerState(context,
                                                                       partialProofData,
                                                                       [
                                                                        { dup: { n: 0 } },
                                                                        { idx: { cached: false,
                                                                                 pushPath: false,
                                                                                 path: [
                                                                                        { tag: 'value',
                                                                                          value: { value: _descriptor_19.toValue(0n),
                                                                                                   alignment: _descriptor_19.alignment() } }] } },
                                                                        { popeq: { cached: false,
                                                                                   result: undefined } }]).value);
    },
    products: {
      isEmpty(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`isEmpty: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_19.toValue(1n),
                                                                                                     alignment: _descriptor_19.alignment() } }] } },
                                                                          'size',
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_2.toValue(0n),
                                                                                                                                 alignment: _descriptor_2.alignment() }).encode() } },
                                                                          'eq',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      size(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`size: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_2.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_19.toValue(1n),
                                                                                                     alignment: _descriptor_19.alignment() } }] } },
                                                                          'size',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      member(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`member: expected 1 argument, received ${args_0.length}`);
        }
        const key_0 = args_0[0];
        if (!(key_0.buffer instanceof ArrayBuffer && key_0.BYTES_PER_ELEMENT === 1 && key_0.length === 32)) {
          __compactRuntime.typeError('member',
                                     'argument 1',
                                     'halalproof.compact line 35 char 1',
                                     'Bytes<32>',
                                     key_0)
        }
        return _descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_19.toValue(1n),
                                                                                                     alignment: _descriptor_19.alignment() } }] } },
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(key_0),
                                                                                                                                 alignment: _descriptor_0.alignment() }).encode() } },
                                                                          'member',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      lookup(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`lookup: expected 1 argument, received ${args_0.length}`);
        }
        const key_0 = args_0[0];
        if (!(key_0.buffer instanceof ArrayBuffer && key_0.BYTES_PER_ELEMENT === 1 && key_0.length === 32)) {
          __compactRuntime.typeError('lookup',
                                     'argument 1',
                                     'halalproof.compact line 35 char 1',
                                     'Bytes<32>',
                                     key_0)
        }
        return _descriptor_3.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_19.toValue(1n),
                                                                                                     alignment: _descriptor_19.alignment() } }] } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_0.toValue(key_0),
                                                                                                     alignment: _descriptor_0.alignment() } }] } },
                                                                          { popeq: { cached: false,
                                                                                     result: undefined } }]).value);
      },
      [Symbol.iterator](...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`iter: expected 0 arguments, received ${args_0.length}`);
        }
        const self_0 = state.asArray()[1];
        return self_0.asMap().keys().map(  (key) => {    const value = self_0.asMap().get(key).asCell();    return [      _descriptor_0.fromValue(key.value),      _descriptor_3.fromValue(value.value)    ];  })[Symbol.iterator]();
      }
    },
    supplierCommitments: {
      isEmpty(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`isEmpty: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_19.toValue(2n),
                                                                                                     alignment: _descriptor_19.alignment() } }] } },
                                                                          'size',
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_2.toValue(0n),
                                                                                                                                 alignment: _descriptor_2.alignment() }).encode() } },
                                                                          'eq',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      size(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`size: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_2.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_19.toValue(2n),
                                                                                                     alignment: _descriptor_19.alignment() } }] } },
                                                                          'size',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      member(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`member: expected 1 argument, received ${args_0.length}`);
        }
        const key_0 = args_0[0];
        if (!(key_0.buffer instanceof ArrayBuffer && key_0.BYTES_PER_ELEMENT === 1 && key_0.length === 32)) {
          __compactRuntime.typeError('member',
                                     'argument 1',
                                     'halalproof.compact line 36 char 1',
                                     'Bytes<32>',
                                     key_0)
        }
        return _descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_19.toValue(2n),
                                                                                                     alignment: _descriptor_19.alignment() } }] } },
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(key_0),
                                                                                                                                 alignment: _descriptor_0.alignment() }).encode() } },
                                                                          'member',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      lookup(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`lookup: expected 1 argument, received ${args_0.length}`);
        }
        const key_0 = args_0[0];
        if (!(key_0.buffer instanceof ArrayBuffer && key_0.BYTES_PER_ELEMENT === 1 && key_0.length === 32)) {
          __compactRuntime.typeError('lookup',
                                     'argument 1',
                                     'halalproof.compact line 36 char 1',
                                     'Bytes<32>',
                                     key_0)
        }
        return _descriptor_0.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_19.toValue(2n),
                                                                                                     alignment: _descriptor_19.alignment() } }] } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_0.toValue(key_0),
                                                                                                     alignment: _descriptor_0.alignment() } }] } },
                                                                          { popeq: { cached: false,
                                                                                     result: undefined } }]).value);
      },
      [Symbol.iterator](...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`iter: expected 0 arguments, received ${args_0.length}`);
        }
        const self_0 = state.asArray()[2];
        return self_0.asMap().keys().map(  (key) => {    const value = self_0.asMap().get(key).asCell();    return [      _descriptor_0.fromValue(key.value),      _descriptor_0.fromValue(value.value)    ];  })[Symbol.iterator]();
      }
    },
    publishedAnswers: {
      isEmpty(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`isEmpty: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_19.toValue(3n),
                                                                                                     alignment: _descriptor_19.alignment() } }] } },
                                                                          'size',
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_2.toValue(0n),
                                                                                                                                 alignment: _descriptor_2.alignment() }).encode() } },
                                                                          'eq',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      size(...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`size: expected 0 arguments, received ${args_0.length}`);
        }
        return _descriptor_2.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_19.toValue(3n),
                                                                                                     alignment: _descriptor_19.alignment() } }] } },
                                                                          'size',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      member(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`member: expected 1 argument, received ${args_0.length}`);
        }
        const key_0 = args_0[0];
        if (!(key_0.buffer instanceof ArrayBuffer && key_0.BYTES_PER_ELEMENT === 1 && key_0.length === 32)) {
          __compactRuntime.typeError('member',
                                     'argument 1',
                                     'halalproof.compact line 37 char 1',
                                     'Bytes<32>',
                                     key_0)
        }
        return _descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_19.toValue(3n),
                                                                                                     alignment: _descriptor_19.alignment() } }] } },
                                                                          { push: { storage: false,
                                                                                    value: __compactRuntime.StateValue.newCell({ value: _descriptor_0.toValue(key_0),
                                                                                                                                 alignment: _descriptor_0.alignment() }).encode() } },
                                                                          'member',
                                                                          { popeq: { cached: true,
                                                                                     result: undefined } }]).value);
      },
      lookup(...args_0) {
        if (args_0.length !== 1) {
          throw new __compactRuntime.CompactError(`lookup: expected 1 argument, received ${args_0.length}`);
        }
        const key_0 = args_0[0];
        if (!(key_0.buffer instanceof ArrayBuffer && key_0.BYTES_PER_ELEMENT === 1 && key_0.length === 32)) {
          __compactRuntime.typeError('lookup',
                                     'argument 1',
                                     'halalproof.compact line 37 char 1',
                                     'Bytes<32>',
                                     key_0)
        }
        return _descriptor_4.fromValue(__compactRuntime.queryLedgerState(context,
                                                                         partialProofData,
                                                                         [
                                                                          { dup: { n: 0 } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_19.toValue(3n),
                                                                                                     alignment: _descriptor_19.alignment() } }] } },
                                                                          { idx: { cached: false,
                                                                                   pushPath: false,
                                                                                   path: [
                                                                                          { tag: 'value',
                                                                                            value: { value: _descriptor_0.toValue(key_0),
                                                                                                     alignment: _descriptor_0.alignment() } }] } },
                                                                          { popeq: { cached: false,
                                                                                     result: undefined } }]).value);
      },
      [Symbol.iterator](...args_0) {
        if (args_0.length !== 0) {
          throw new __compactRuntime.CompactError(`iter: expected 0 arguments, received ${args_0.length}`);
        }
        const self_0 = state.asArray()[3];
        return self_0.asMap().keys().map(  (key) => {    const value = self_0.asMap().get(key).asCell();    return [      _descriptor_0.fromValue(key.value),      _descriptor_4.fromValue(value.value)    ];  })[Symbol.iterator]();
      }
    },
    get registeredProducts() {
      return _descriptor_2.fromValue(__compactRuntime.queryLedgerState(context,
                                                                       partialProofData,
                                                                       [
                                                                        { dup: { n: 0 } },
                                                                        { idx: { cached: false,
                                                                                 pushPath: false,
                                                                                 path: [
                                                                                        { tag: 'value',
                                                                                          value: { value: _descriptor_19.toValue(4n),
                                                                                                   alignment: _descriptor_19.alignment() } }] } },
                                                                        { popeq: { cached: true,
                                                                                   result: undefined } }]).value);
    },
    get attestations() {
      return _descriptor_2.fromValue(__compactRuntime.queryLedgerState(context,
                                                                       partialProofData,
                                                                       [
                                                                        { dup: { n: 0 } },
                                                                        { idx: { cached: false,
                                                                                 pushPath: false,
                                                                                 path: [
                                                                                        { tag: 'value',
                                                                                          value: { value: _descriptor_19.toValue(5n),
                                                                                                   alignment: _descriptor_19.alignment() } }] } },
                                                                        { popeq: { cached: true,
                                                                                   result: undefined } }]).value);
    },
    get revocations() {
      return _descriptor_2.fromValue(__compactRuntime.queryLedgerState(context,
                                                                       partialProofData,
                                                                       [
                                                                        { dup: { n: 0 } },
                                                                        { idx: { cached: false,
                                                                                 pushPath: false,
                                                                                 path: [
                                                                                        { tag: 'value',
                                                                                          value: { value: _descriptor_19.toValue(6n),
                                                                                                   alignment: _descriptor_19.alignment() } }] } },
                                                                        { popeq: { cached: true,
                                                                                   result: undefined } }]).value);
    }
  };
}
const _emptyContext = {
  callContext: { currentQueryContext: new __compactRuntime.QueryContext(new __compactRuntime.ContractState().data, __compactRuntime.dummyContractAddress()), currentGasCost: __compactRuntime.emptyRunningCost() }
};
const _dummyContract = new Contract({
  localSecretKey: (...args) => undefined,
  manifestDigest: (...args) => undefined,
  manifestSalt: (...args) => undefined,
  manifestSiblings: (...args) => undefined,
  manifestBits: (...args) => undefined,
  supplierApproved: (...args) => undefined
});
export const pureCircuits = {
  deriveKey: (...args_0) => {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`deriveKey: expected 1 argument (as invoked from Typescript), received ${args_0.length}`);
    }
    const sk_0 = args_0[0];
    if (!(sk_0.buffer instanceof ArrayBuffer && sk_0.BYTES_PER_ELEMENT === 1 && sk_0.length === 32)) {
      __compactRuntime.typeError('deriveKey',
                                 'argument 1',
                                 'halalproof.compact line 73 char 1',
                                 'Bytes<32>',
                                 sk_0)
    }
    return _dummyContract._deriveKey_0(sk_0);
  },
  manifestLeaf: (...args_0) => {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`manifestLeaf: expected 1 argument (as invoked from Typescript), received ${args_0.length}`);
    }
    const entry_0 = args_0[0];
    if (!(entry_0.buffer instanceof ArrayBuffer && entry_0.BYTES_PER_ELEMENT === 1 && entry_0.length === 32)) {
      __compactRuntime.typeError('manifestLeaf',
                                 'argument 1',
                                 'halalproof.compact line 78 char 1',
                                 'Bytes<32>',
                                 entry_0)
    }
    return _dummyContract._manifestLeaf_0(entry_0);
  },
  supplierLeaf: (...args_0) => {
    if (args_0.length !== 2) {
      throw new __compactRuntime.CompactError(`supplierLeaf: expected 2 arguments (as invoked from Typescript), received ${args_0.length}`);
    }
    const supplierId_0 = args_0[0];
    const approved_0 = args_0[1];
    if (!(supplierId_0.buffer instanceof ArrayBuffer && supplierId_0.BYTES_PER_ELEMENT === 1 && supplierId_0.length === 32)) {
      __compactRuntime.typeError('supplierLeaf',
                                 'argument 1',
                                 'halalproof.compact line 84 char 1',
                                 'Bytes<32>',
                                 supplierId_0)
    }
    if (!(typeof(approved_0) === 'boolean')) {
      __compactRuntime.typeError('supplierLeaf',
                                 'argument 2',
                                 'halalproof.compact line 84 char 1',
                                 'Boolean',
                                 approved_0)
    }
    return _dummyContract._supplierLeaf_0(supplierId_0, approved_0);
  },
  nodeHash: (...args_0) => {
    if (args_0.length !== 2) {
      throw new __compactRuntime.CompactError(`nodeHash: expected 2 arguments (as invoked from Typescript), received ${args_0.length}`);
    }
    const left_0 = args_0[0];
    const right_0 = args_0[1];
    if (!(left_0.buffer instanceof ArrayBuffer && left_0.BYTES_PER_ELEMENT === 1 && left_0.length === 32)) {
      __compactRuntime.typeError('nodeHash',
                                 'argument 1',
                                 'halalproof.compact line 89 char 1',
                                 'Bytes<32>',
                                 left_0)
    }
    if (!(right_0.buffer instanceof ArrayBuffer && right_0.BYTES_PER_ELEMENT === 1 && right_0.length === 32)) {
      __compactRuntime.typeError('nodeHash',
                                 'argument 2',
                                 'halalproof.compact line 89 char 1',
                                 'Bytes<32>',
                                 right_0)
    }
    return _dummyContract._nodeHash_0(left_0, right_0);
  },
  manifestCommitment: (...args_0) => {
    if (args_0.length !== 2) {
      throw new __compactRuntime.CompactError(`manifestCommitment: expected 2 arguments (as invoked from Typescript), received ${args_0.length}`);
    }
    const digest_0 = args_0[0];
    const salt_0 = args_0[1];
    if (!(digest_0.buffer instanceof ArrayBuffer && digest_0.BYTES_PER_ELEMENT === 1 && digest_0.length === 32)) {
      __compactRuntime.typeError('manifestCommitment',
                                 'argument 1',
                                 'halalproof.compact line 108 char 1',
                                 'Bytes<32>',
                                 digest_0)
    }
    if (!(salt_0.buffer instanceof ArrayBuffer && salt_0.BYTES_PER_ELEMENT === 1 && salt_0.length === 32)) {
      __compactRuntime.typeError('manifestCommitment',
                                 'argument 2',
                                 'halalproof.compact line 108 char 1',
                                 'Bytes<32>',
                                 salt_0)
    }
    return _dummyContract._manifestCommitment_0(digest_0, salt_0);
  },
  answerKey: (...args_0) => {
    if (args_0.length !== 3) {
      throw new __compactRuntime.CompactError(`answerKey: expected 3 arguments (as invoked from Typescript), received ${args_0.length}`);
    }
    const productId_0 = args_0[0];
    const nonce_0 = args_0[1];
    const supplierId_0 = args_0[2];
    if (!(productId_0.buffer instanceof ArrayBuffer && productId_0.BYTES_PER_ELEMENT === 1 && productId_0.length === 32)) {
      __compactRuntime.typeError('answerKey',
                                 'argument 1',
                                 'halalproof.compact line 113 char 1',
                                 'Bytes<32>',
                                 productId_0)
    }
    if (!(nonce_0.buffer instanceof ArrayBuffer && nonce_0.BYTES_PER_ELEMENT === 1 && nonce_0.length === 32)) {
      __compactRuntime.typeError('answerKey',
                                 'argument 2',
                                 'halalproof.compact line 113 char 1',
                                 'Bytes<32>',
                                 nonce_0)
    }
    if (!(supplierId_0.buffer instanceof ArrayBuffer && supplierId_0.BYTES_PER_ELEMENT === 1 && supplierId_0.length === 32)) {
      __compactRuntime.typeError('answerKey',
                                 'argument 3',
                                 'halalproof.compact line 113 char 1',
                                 'Bytes<32>',
                                 supplierId_0)
    }
    return _dummyContract._answerKey_0(productId_0, nonce_0, supplierId_0);
  },
  supplierSaltOf: (...args_0) => {
    if (args_0.length !== 1) {
      throw new __compactRuntime.CompactError(`supplierSaltOf: expected 1 argument (as invoked from Typescript), received ${args_0.length}`);
    }
    const sk_0 = args_0[0];
    if (!(sk_0.buffer instanceof ArrayBuffer && sk_0.BYTES_PER_ELEMENT === 1 && sk_0.length === 32)) {
      __compactRuntime.typeError('supplierSaltOf',
                                 'argument 1',
                                 'halalproof.compact line 122 char 1',
                                 'Bytes<32>',
                                 sk_0)
    }
    return _dummyContract._supplierSaltOf_0(sk_0);
  },
  supplierKey: (...args_0) => {
    if (args_0.length !== 4) {
      throw new __compactRuntime.CompactError(`supplierKey: expected 4 arguments (as invoked from Typescript), received ${args_0.length}`);
    }
    const productId_0 = args_0[0];
    const manifestRoot_0 = args_0[1];
    const supplierId_0 = args_0[2];
    const salt_0 = args_0[3];
    if (!(productId_0.buffer instanceof ArrayBuffer && productId_0.BYTES_PER_ELEMENT === 1 && productId_0.length === 32)) {
      __compactRuntime.typeError('supplierKey',
                                 'argument 1',
                                 'halalproof.compact line 130 char 1',
                                 'Bytes<32>',
                                 productId_0)
    }
    if (!(manifestRoot_0.buffer instanceof ArrayBuffer && manifestRoot_0.BYTES_PER_ELEMENT === 1 && manifestRoot_0.length === 32)) {
      __compactRuntime.typeError('supplierKey',
                                 'argument 2',
                                 'halalproof.compact line 130 char 1',
                                 'Bytes<32>',
                                 manifestRoot_0)
    }
    if (!(supplierId_0.buffer instanceof ArrayBuffer && supplierId_0.BYTES_PER_ELEMENT === 1 && supplierId_0.length === 32)) {
      __compactRuntime.typeError('supplierKey',
                                 'argument 3',
                                 'halalproof.compact line 130 char 1',
                                 'Bytes<32>',
                                 supplierId_0)
    }
    if (!(salt_0.buffer instanceof ArrayBuffer && salt_0.BYTES_PER_ELEMENT === 1 && salt_0.length === 32)) {
      __compactRuntime.typeError('supplierKey',
                                 'argument 4',
                                 'halalproof.compact line 130 char 1',
                                 'Bytes<32>',
                                 salt_0)
    }
    return _dummyContract._supplierKey_0(productId_0,
                                         manifestRoot_0,
                                         supplierId_0,
                                         salt_0);
  },
  supplierBlinding: (...args_0) => {
    if (args_0.length !== 2) {
      throw new __compactRuntime.CompactError(`supplierBlinding: expected 2 arguments (as invoked from Typescript), received ${args_0.length}`);
    }
    const slot_0 = args_0[0];
    const salt_0 = args_0[1];
    if (!(slot_0.buffer instanceof ArrayBuffer && slot_0.BYTES_PER_ELEMENT === 1 && slot_0.length === 32)) {
      __compactRuntime.typeError('supplierBlinding',
                                 'argument 1',
                                 'halalproof.compact line 136 char 1',
                                 'Bytes<32>',
                                 slot_0)
    }
    if (!(salt_0.buffer instanceof ArrayBuffer && salt_0.BYTES_PER_ELEMENT === 1 && salt_0.length === 32)) {
      __compactRuntime.typeError('supplierBlinding',
                                 'argument 2',
                                 'halalproof.compact line 136 char 1',
                                 'Bytes<32>',
                                 salt_0)
    }
    return _dummyContract._supplierBlinding_0(slot_0, salt_0);
  }
};
export const expectedVk = {
  'answerSupplierQuery': 'b91b65f6de1be6981bff62078eee262bc70087f5892a92c2db4f08f72f88ad06',
  'attest': '9a82982fcec7cd439d903ba962fa0a9e735496ab7ea0143af12a962cae80a7d3',
  'checkCertification': 'bb0749efb30d2289ec0c5c10e4b8aeaeb0ba83279053527d420c4ec2601227ca',
  'commitSupplier': 'ab3634df8f3a28fd1158f8fdaa4494bf331ce2a4ff9a7316854cf090e27f38e9',
  'registerProduct': '02b0924a6f21779c5e6807d0242e05b03e24bc03bd2206032a3b2c933af653cb',
  'revoke': '74f9860e5b7b17f372b44882bf0c5913f8566a6d686375660328ef3d563723c0',
  'updateManifest': '03de0766da1a9c252431eb495b4dc16c5e69faa004baaf889b9ed78ffe98faa0',
  'verifyAnswer': '58cfaae6a64dc23c3066e79428790240298c0b72f0d0b943505c0597be2dfaaa',
};

export const circuitSignatures = {
  'deriveKey': {pure: true, provable: false, argumentTypes: [{tag: 'Bytes', length: 32}], resultType: {tag: 'Bytes', length: 32}},
  'manifestLeaf': {pure: true, provable: false, argumentTypes: [{tag: 'Bytes', length: 32}], resultType: {tag: 'Bytes', length: 32}},
  'supplierLeaf': {pure: true, provable: false, argumentTypes: [{tag: 'Bytes', length: 32}, {tag: 'Boolean'}], resultType: {tag: 'Bytes', length: 32}},
  'nodeHash': {pure: true, provable: false, argumentTypes: [{tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}], resultType: {tag: 'Bytes', length: 32}},
  'manifestCommitment': {pure: true, provable: false, argumentTypes: [{tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}], resultType: {tag: 'Bytes', length: 32}},
  'answerKey': {pure: true, provable: false, argumentTypes: [{tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}], resultType: {tag: 'Bytes', length: 32}},
  'supplierSaltOf': {pure: true, provable: false, argumentTypes: [{tag: 'Bytes', length: 32}], resultType: {tag: 'Bytes', length: 32}},
  'supplierKey': {pure: true, provable: false, argumentTypes: [{tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}], resultType: {tag: 'Bytes', length: 32}},
  'supplierBlinding': {pure: true, provable: false, argumentTypes: [{tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}], resultType: {tag: 'Bytes', length: 32}},
  'commitSupplier': {pure: false, provable: true, argumentTypes: [{tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}, {tag: 'Boolean'}], resultType: {tag: 'Tuple', types: []}},
  'registerProduct': {pure: false, provable: true, argumentTypes: [{tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}], resultType: {tag: 'Tuple', types: []}},
  'updateManifest': {pure: false, provable: true, argumentTypes: [{tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}], resultType: {tag: 'Tuple', types: []}},
  'attest': {pure: false, provable: true, argumentTypes: [{tag: 'Bytes', length: 32}, {tag: 'Uint', maxval: '18446744073709551615'}], resultType: {tag: 'Tuple', types: []}},
  'revoke': {pure: false, provable: true, argumentTypes: [{tag: 'Bytes', length: 32}], resultType: {tag: 'Tuple', types: []}},
  'checkCertification': {pure: false, provable: true, argumentTypes: [{tag: 'Bytes', length: 32}], resultType: {tag: 'Tuple', types: [{tag: 'Boolean'}, {tag: 'Uint', maxval: '18446744073709551615'}]}},
  'answerSupplierQuery': {pure: false, provable: true, argumentTypes: [{tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}], resultType: {tag: 'Tuple', types: []}},
  'verifyAnswer': {pure: false, provable: true, argumentTypes: [{tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}, {tag: 'Bytes', length: 32}], resultType: {tag: 'Boolean'}},
};

export const declaredInterfaces = {};

//# sourceMappingURL=index.js.map
